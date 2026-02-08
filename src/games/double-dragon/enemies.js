/**
 * Double Dragon enemy types and AI.
 */

const THUG_SPEED = 55;
const BRUISER_SPEED = 35;
const KNIFE_SPEED = 45;
const ATTACK_RANGE = 28;
const KNIFE_THROW_RANGE = 150;
const ATTACK_COOLDOWN = 800;
const HURT_TIME = 400;

const ENEMY_DEFS = {
  thug: { w: 22, h: 36, hp: 30, speed: THUG_SPEED, damage: 8, color: '#cc4444', score: 100 },
  bruiser: { w: 28, h: 42, hp: 80, speed: BRUISER_SPEED, damage: 15, color: '#886644', score: 300 },
  knife: { w: 20, h: 34, hp: 25, speed: KNIFE_SPEED, damage: 6, color: '#cc44cc', score: 200 },
};

export function createEnemy(type, x, groundY) {
  const def = ENEMY_DEFS[type];
  return {
    type,
    x,
    y: groundY,
    w: def.w,
    h: def.h,
    hp: def.hp,
    maxHp: def.hp,
    speed: def.speed,
    damage: def.damage,
    color: def.color,
    score: def.score,
    state: 'idle', // idle, approaching, attacking, hurt, dead
    stateTimer: 500,
    attackCooldown: 0,
    facing: -1,
    walkFrame: 0,
    walkTimer: 0,
    knives: [],
    deathTimer: 0,
  };
}

export function updateEnemy(enemy, dt, playerX, playerY, groundY) {
  enemy.stateTimer -= dt;
  if (enemy.attackCooldown > 0) enemy.attackCooldown -= dt;

  // Walk animation
  if (enemy.state === 'approaching') {
    enemy.walkTimer += dt;
    if (enemy.walkTimer >= 180) {
      enemy.walkTimer = 0;
      enemy.walkFrame = (enemy.walkFrame + 1) % 4;
    }
  }

  // Update knives
  for (let i = enemy.knives.length - 1; i >= 0; i--) {
    const k = enemy.knives[i];
    k.x += k.dir * 200 * (dt / 1000);
    k.life -= dt;
    if (k.life <= 0) enemy.knives.splice(i, 1);
  }

  switch (enemy.state) {
    case 'idle':
      if (enemy.stateTimer <= 0) {
        enemy.state = 'approaching';
      }
      break;

    case 'approaching': {
      const dx = playerX - enemy.x;
      enemy.facing = dx > 0 ? 1 : -1;
      const dist = Math.abs(dx);

      if (enemy.type === 'knife' && dist < KNIFE_THROW_RANGE && dist > 80 && enemy.attackCooldown <= 0) {
        enemy.state = 'attacking';
        enemy.stateTimer = 400;
        enemy.attackCooldown = ATTACK_COOLDOWN * 2;
        enemy.knives.push({
          x: enemy.x + (enemy.facing > 0 ? enemy.w : -8),
          y: enemy.y - enemy.h / 2,
          dir: enemy.facing,
          w: 8,
          h: 4,
          life: 2000,
          damage: enemy.damage,
        });
      } else if (dist < ATTACK_RANGE && enemy.attackCooldown <= 0) {
        enemy.state = 'attacking';
        enemy.stateTimer = 300;
        enemy.attackCooldown = ATTACK_COOLDOWN;
      } else {
        // Move toward player
        enemy.x += enemy.facing * enemy.speed * (dt / 1000);
        // Back away if knife thrower is too close
        if (enemy.type === 'knife' && dist < 60) {
          enemy.x -= enemy.facing * enemy.speed * 1.5 * (dt / 1000);
        }
      }
      break;
    }

    case 'attacking':
      if (enemy.stateTimer <= 0) {
        enemy.state = 'approaching';
      }
      break;

    case 'hurt':
      if (enemy.stateTimer <= 0) {
        if (enemy.hp <= 0) {
          enemy.state = 'dead';
          enemy.deathTimer = 600;
        } else {
          enemy.state = 'approaching';
        }
      }
      break;

    case 'dead':
      enemy.deathTimer -= dt;
      break;
  }
}

export function hitEnemy(enemy, damage) {
  if (enemy.state === 'dead' || enemy.state === 'hurt') return false;
  enemy.hp -= damage;
  enemy.state = 'hurt';
  enemy.stateTimer = HURT_TIME;
  // Knockback
  enemy.x -= enemy.facing * 8;
  return true;
}

export function getEnemyAttackHitbox(enemy) {
  if (enemy.state !== 'attacking' || enemy.type === 'knife') return null;
  return {
    x: enemy.facing > 0 ? enemy.x + enemy.w : enemy.x - ATTACK_RANGE,
    y: enemy.y - enemy.h + 8,
    w: ATTACK_RANGE,
    h: 16,
    damage: enemy.damage,
  };
}

export function drawEnemy(ctx, enemy, cameraX) {
  const x = enemy.x - cameraX;
  const y = enemy.y;
  const { w, h, state, facing, color, walkFrame, type } = enemy;
  const bx = x;
  const by = y - h;

  if (state === 'dead') {
    // Falling down
    const alpha = Math.max(0, enemy.deathTimer / 600);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fillRect(bx, by + h - 10, w, 10);
    // Head on ground
    ctx.fillStyle = '#ddaa77';
    ctx.fillRect(bx + 4, by + h - 14, w - 8, 8);
    ctx.globalAlpha = 1;
    return;
  }

  // Body
  ctx.fillStyle = state === 'hurt' ? '#ff8888' : color;
  ctx.fillRect(bx + 3, by + 10, w - 6, h - 16);

  // Head
  ctx.fillStyle = '#ddaa77';
  ctx.fillRect(bx + 5, by, w - 10, 10);

  if (type === 'bruiser') {
    // Bigger head, bald
    ctx.fillStyle = '#ddaa77';
    ctx.fillRect(bx + 3, by - 2, w - 6, 12);
  } else if (type === 'knife') {
    // Headband
    ctx.fillStyle = '#ff44ff';
    ctx.fillRect(bx + 4, by + 2, w - 8, 3);
  } else {
    // Mohawk
    ctx.fillStyle = '#663333';
    ctx.fillRect(bx + w / 2 - 2, by - 4, 4, 6);
  }

  // Legs
  ctx.fillStyle = '#555';
  const legOff = state === 'approaching' ? (walkFrame % 2 === 0 ? 2 : -2) : 0;
  ctx.fillRect(bx + 4, by + h - 8, 5, 8 + legOff);
  ctx.fillRect(bx + w - 9, by + h - 8, 5, 8 - legOff);

  // Arms
  ctx.fillStyle = '#ddaa77';
  if (state === 'attacking' && type !== 'knife') {
    const armX = facing > 0 ? bx + w : bx - 16;
    ctx.fillRect(armX, by + 14, 16, 5);
    ctx.fillStyle = '#bb8855';
    ctx.fillRect(facing > 0 ? armX + 12 : armX, by + 12, 5, 7);
  } else {
    ctx.fillRect(bx - 2, by + 12, 4, 6);
    ctx.fillRect(bx + w - 2, by + 12, 4, 6);
  }

  // Knives (projectiles)
  ctx.fillStyle = '#ccc';
  for (const k of enemy.knives) {
    const kx = k.x - cameraX;
    ctx.fillRect(kx, k.y, k.w, k.h);
    ctx.fillStyle = '#fff';
    ctx.fillRect(kx + (k.dir > 0 ? k.w - 2 : 0), k.y, 2, k.h);
    ctx.fillStyle = '#ccc';
  }

  // Health bar
  if (enemy.hp < enemy.maxHp && state !== 'dead') {
    const barW = 24;
    const barH = 2;
    const barX = bx + (w - barW) / 2;
    const barY = by - 6;
    ctx.fillStyle = '#333';
    ctx.fillRect(barX, barY, barW, barH);
    ctx.fillStyle = '#ff4444';
    ctx.fillRect(barX, barY, barW * (enemy.hp / enemy.maxHp), barH);
  }
}
