/**
 * Enemy vehicles for Spy Hunter.
 */

const ENEMY_W = 18;
const ENEMY_H = 28;
const SPAWN_INTERVAL_BASE = 1500;
const SPAWN_INTERVAL_MIN = 600;

export function createEnemyManager() {
  let enemies = [];
  let spawnTimer = 0;
  let totalSpawned = 0;
  let weaponVan = null;
  let vanTimer = 0;
  const VAN_INTERVAL = 15000;

  function spawn(roadCenter, roadW) {
    const types = ['blocker', 'swerve', 'slasher'];
    const weights = [0.4, 0.35, 0.25];
    let r = Math.random();
    let type = types[0];
    for (let i = 0; i < weights.length; i++) {
      r -= weights[i];
      if (r <= 0) { type = types[i]; break; }
    }

    const roadLeft = roadCenter - roadW / 2;
    const laneW = roadW / 4;
    const lane = Math.floor(Math.random() * 4);
    const x = roadLeft + lane * laneW + (laneW - ENEMY_W) / 2;

    enemies.push({
      type,
      x,
      y: -ENEMY_H - 20,
      baseX: x,
      swervePhase: Math.random() * Math.PI * 2,
      hp: type === 'blocker' ? 1 : 1,
      spinOut: 0,
      active: true,
    });
    totalSpawned++;
  }

  function update(dt, roadSpeed, roadCenter, roadW, playerX) {
    const spawnInterval = Math.max(SPAWN_INTERVAL_MIN, SPAWN_INTERVAL_BASE - totalSpawned * 15);
    spawnTimer += dt;
    if (spawnTimer >= spawnInterval) {
      spawnTimer = 0;
      spawn(roadCenter, roadW);
    }

    const roadLeft = roadCenter - roadW / 2;
    const roadRight = roadCenter + roadW / 2;

    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];

      if (e.spinOut > 0) {
        e.spinOut -= dt;
        e.y += roadSpeed * (dt / 1000) * 0.3;
        e.x += Math.sin(e.spinOut * 0.01) * 3;
        if (e.spinOut <= 0) {
          enemies.splice(i, 1);
        }
        continue;
      }

      // Move down (relative to player speed)
      const moveSpeed = roadSpeed * 0.4;
      e.y += moveSpeed * (dt / 1000);

      // Type-specific AI
      switch (e.type) {
        case 'blocker':
          // Slowly drift toward player's lane
          if (e.x + ENEMY_W / 2 < playerX) e.x += 20 * (dt / 1000);
          else if (e.x + ENEMY_W / 2 > playerX + 20) e.x -= 20 * (dt / 1000);
          break;

        case 'swerve':
          e.swervePhase += dt * 0.003;
          e.x = e.baseX + Math.sin(e.swervePhase) * 30;
          break;

        case 'slasher':
          // Drive alongside then swerve into player
          if (e.y > 200 && e.y < 450) {
            const targetX = playerX - 2;
            e.x += (targetX - e.x) * 0.003 * dt;
          }
          break;
      }

      // Clamp to road
      if (e.x < roadLeft + 2) e.x = roadLeft + 2;
      if (e.x + ENEMY_W > roadRight - 2) e.x = roadRight - 2 - ENEMY_W;

      // Remove if off bottom
      if (e.y > 600) {
        enemies.splice(i, 1);
      }
    }

    // Weapon van
    vanTimer += dt;
    if (!weaponVan && vanTimer >= VAN_INTERVAL) {
      vanTimer = 0;
      weaponVan = {
        x: roadCenter - 12,
        y: -40,
        w: 24,
        h: 36,
        speed: roadSpeed * 0.6,
        weapon: Math.random() < 0.5 ? 'oil' : 'smoke',
        active: true,
      };
    }
    if (weaponVan && weaponVan.active) {
      weaponVan.y += weaponVan.speed * (dt / 1000);
      if (weaponVan.y > 600) {
        weaponVan = null;
      }
    }

    return weaponVan;
  }

  function hitEnemy(index) {
    const e = enemies[index];
    if (!e) return;
    e.hp--;
    if (e.hp <= 0) {
      e.spinOut = 800;
    }
  }

  function spinOutEnemy(index) {
    const e = enemies[index];
    if (!e) return;
    e.spinOut = 1000;
  }

  function collectVan() {
    const van = weaponVan;
    weaponVan = null;
    vanTimer = 0;
    return van;
  }

  return {
    enemies,
    update,
    hitEnemy,
    spinOutEnemy,
    collectVan,
    getWeaponVan: () => weaponVan,
    ENEMY_W,
    ENEMY_H,
  };
}

export function drawEnemy(ctx, enemy) {
  const { x, y, type, spinOut } = enemy;

  if (spinOut > 0) {
    // Spinning out
    ctx.save();
    ctx.translate(x + ENEMY_W / 2, y + ENEMY_H / 2);
    ctx.rotate(spinOut * 0.01);
    ctx.fillStyle = '#ff8800';
    ctx.fillRect(-ENEMY_W / 2, -ENEMY_H / 2, ENEMY_W, ENEMY_H);
    ctx.restore();
    return;
  }

  switch (type) {
    case 'blocker':
      ctx.fillStyle = '#888';
      ctx.fillRect(x + 2, y + 1, ENEMY_W - 4, ENEMY_H - 2);
      ctx.fillStyle = '#666';
      ctx.fillRect(x + 4, y + 6, ENEMY_W - 8, 6);
      break;

    case 'swerve':
      ctx.fillStyle = '#dd4444';
      ctx.fillRect(x + 2, y + 1, ENEMY_W - 4, ENEMY_H - 2);
      ctx.fillStyle = '#aa2222';
      ctx.fillRect(x + 4, y + 6, ENEMY_W - 8, 6);
      break;

    case 'slasher':
      ctx.fillStyle = '#dddd00';
      ctx.fillRect(x + 2, y + 1, ENEMY_W - 4, ENEMY_H - 2);
      ctx.fillStyle = '#aaaa00';
      ctx.fillRect(x + 4, y + 6, ENEMY_W - 8, 6);
      // Blade markers
      ctx.fillStyle = '#fff';
      ctx.fillRect(x - 2, y + ENEMY_H / 2 - 1, 4, 2);
      ctx.fillRect(x + ENEMY_W - 2, y + ENEMY_H / 2 - 1, 4, 2);
      break;
  }

  // Wheels
  ctx.fillStyle = '#222';
  ctx.fillRect(x, y + 3, 2, 6);
  ctx.fillRect(x + ENEMY_W - 2, y + 3, 2, 6);
  ctx.fillRect(x, y + ENEMY_H - 9, 2, 6);
  ctx.fillRect(x + ENEMY_W - 2, y + ENEMY_H - 9, 2, 6);
}

export function drawWeaponVan(ctx, van) {
  ctx.fillStyle = '#4a4a4a';
  ctx.fillRect(van.x + 2, van.y + 1, van.w - 4, van.h - 2);
  ctx.fillStyle = '#00aa00';
  ctx.fillRect(van.x + 4, van.y + 4, van.w - 8, van.h - 12);
  ctx.fillStyle = '#fff';
  ctx.font = '6px "Press Start 2P"';
  ctx.textAlign = 'center';
  ctx.fillText(van.weapon === 'oil' ? 'OIL' : 'SMK', van.x + van.w / 2, van.y + van.h / 2 + 2);
  ctx.textAlign = 'left';
}
