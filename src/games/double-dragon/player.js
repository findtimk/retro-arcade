/**
 * Double Dragon player character.
 */

export const PLAYER_W = 24;
export const PLAYER_H = 40;
const MOVE_SPEED = 100;
const JUMP_VELOCITY = -280;
const GRAVITY = 600;
const PUNCH_RANGE = 30;
const PUNCH_DAMAGE = 10;
const KICK_RANGE = 35;
const KICK_DAMAGE = 15;
const PUNCH_DURATION = 200;
const KICK_DURATION = 300;
const HURT_DURATION = 300;
const INVINCIBLE_DURATION = 500;

export function createPlayer(startX, groundY) {
  let x = startX;
  let y = groundY;
  let velY = 0;
  let hp = 100;
  let maxHp = 100;
  let state = 'idle'; // idle, walking, punching, kicking, jumping, hurt
  let stateTimer = 0;
  let facing = 1; // 1 = right, -1 = left
  let invincible = 0;
  let onGround = true;
  let walkFrame = 0;
  let walkTimer = 0;
  let score = 0;

  function setState(newState, duration = 0) {
    state = newState;
    stateTimer = duration;
  }

  function moveLeft(dt) {
    if (state === 'punching' || state === 'kicking' || state === 'hurt') return;
    x -= MOVE_SPEED * (dt / 1000);
    facing = -1;
    if (state !== 'jumping') setState('walking');
  }

  function moveRight(dt) {
    if (state === 'punching' || state === 'kicking' || state === 'hurt') return;
    x += MOVE_SPEED * (dt / 1000);
    facing = 1;
    if (state !== 'jumping') setState('walking');
  }

  function punch() {
    if (state === 'punching' || state === 'kicking' || state === 'hurt') return false;
    setState('punching', PUNCH_DURATION);
    return true;
  }

  function kick() {
    if (state === 'punching' || state === 'kicking' || state === 'hurt') return false;
    setState('kicking', KICK_DURATION);
    return true;
  }

  function jump() {
    if (!onGround || state === 'hurt') return false;
    velY = JUMP_VELOCITY;
    onGround = false;
    setState('jumping');
    return true;
  }

  function takeDamage(dmg) {
    if (invincible > 0) return false;
    hp -= dmg;
    if (hp <= 0) hp = 0;
    setState('hurt', HURT_DURATION);
    invincible = INVINCIBLE_DURATION;
    return true;
  }

  function getAttackHitbox() {
    if (state === 'punching') {
      return {
        x: facing > 0 ? x + PLAYER_W : x - PUNCH_RANGE,
        y: y - PLAYER_H + 8,
        w: PUNCH_RANGE,
        h: 16,
        damage: PUNCH_DAMAGE,
      };
    }
    if (state === 'kicking') {
      return {
        x: facing > 0 ? x + PLAYER_W : x - KICK_RANGE,
        y: y - PLAYER_H + 16,
        w: KICK_RANGE,
        h: 14,
        damage: KICK_DAMAGE,
      };
    }
    return null;
  }

  function update(dt, groundY, levelWidth) {
    if (invincible > 0) invincible -= dt;

    // State timer
    if (stateTimer > 0) {
      stateTimer -= dt;
      if (stateTimer <= 0) {
        if (state === 'punching' || state === 'kicking' || state === 'hurt') {
          setState('idle');
        }
      }
    }

    // Gravity
    if (!onGround) {
      velY += GRAVITY * (dt / 1000);
      y += velY * (dt / 1000);
      if (y >= groundY) {
        y = groundY;
        velY = 0;
        onGround = true;
        if (state === 'jumping') setState('idle');
      }
    }

    // Walk animation
    if (state === 'walking') {
      walkTimer += dt;
      if (walkTimer >= 150) {
        walkTimer = 0;
        walkFrame = (walkFrame + 1) % 4;
      }
    } else {
      walkFrame = 0;
      walkTimer = 0;
    }

    // Clamp to level bounds
    if (x < 0) x = 0;
    if (x + PLAYER_W > levelWidth) x = levelWidth - PLAYER_W;

    // Reset to idle if walking but no movement input this frame
    // (handled externally by checking if move was called)
  }

  function resetIdle() {
    if (state === 'walking') setState('idle');
  }

  function addScore(pts) { score += pts; }

  return {
    moveLeft,
    moveRight,
    punch,
    kick,
    jump,
    takeDamage,
    getAttackHitbox,
    update,
    resetIdle,
    addScore,
    getX: () => x,
    getY: () => y,
    getHP: () => hp,
    getMaxHP: () => maxHp,
    getState: () => state,
    getStateTimer: () => stateTimer,
    getFacing: () => facing,
    getWalkFrame: () => walkFrame,
    getScore: () => score,
    isInvincible: () => invincible > 0,
    isAlive: () => hp > 0,
    PLAYER_W,
    PLAYER_H,
  };
}

export function drawPlayer(ctx, player, cameraX) {
  const x = player.getX() - cameraX;
  const y = player.getY();
  const state = player.getState();
  const facing = player.getFacing();
  const walkFrame = player.getWalkFrame();

  if (player.isInvincible() && Math.floor(Date.now() / 80) % 2 === 0) return;

  const w = PLAYER_W;
  const h = PLAYER_H;
  const bx = x;
  const by = y - h;

  // Body
  ctx.fillStyle = '#4488ff';
  ctx.fillRect(bx + 4, by + 12, w - 8, h - 20);

  // Head
  ctx.fillStyle = '#ffcc88';
  ctx.fillRect(bx + 6, by, w - 12, 12);

  // Hair
  ctx.fillStyle = '#aa6633';
  ctx.fillRect(bx + 5, by - 2, w - 10, 5);

  // Legs
  ctx.fillStyle = '#3366aa';
  const legOffset = state === 'walking' ? (walkFrame % 2 === 0 ? 3 : -3) : 0;
  ctx.fillRect(bx + 5, by + h - 10, 5, 10 + legOffset);
  ctx.fillRect(bx + w - 10, by + h - 10, 5, 10 - legOffset);

  // Shoes
  ctx.fillStyle = '#663300';
  ctx.fillRect(bx + 4, by + h - 2 + legOffset, 7, 3);
  ctx.fillRect(bx + w - 11, by + h - 2 - legOffset, 7, 3);

  // Arms
  ctx.fillStyle = '#ffcc88';
  if (state === 'punching') {
    // Extended punch arm
    const armX = facing > 0 ? bx + w : bx - 20;
    ctx.fillRect(armX, by + 16, 20, 6);
    // Fist
    ctx.fillStyle = '#ffbb66';
    ctx.fillRect(facing > 0 ? armX + 16 : armX, by + 14, 6, 8);
    // Other arm
    ctx.fillStyle = '#ffcc88';
    ctx.fillRect(facing > 0 ? bx - 2 : bx + w - 4, by + 18, 6, 5);
  } else if (state === 'kicking') {
    // Extended kick leg
    ctx.fillStyle = '#3366aa';
    const legX = facing > 0 ? bx + w : bx - 22;
    ctx.fillRect(legX, by + h - 14, 22, 6);
    ctx.fillStyle = '#663300';
    ctx.fillRect(facing > 0 ? legX + 18 : legX, by + h - 16, 6, 8);
    // Arms normal
    ctx.fillStyle = '#ffcc88';
    ctx.fillRect(bx - 2, by + 18, 5, 5);
    ctx.fillRect(bx + w - 3, by + 18, 5, 5);
  } else if (state === 'hurt') {
    ctx.fillStyle = '#ff6666';
    ctx.fillRect(bx + 4, by + 12, w - 8, h - 20);
    ctx.fillRect(bx - 4, by + 18, 5, 5);
    ctx.fillRect(bx + w, by + 18, 5, 5);
  } else {
    // Normal arms
    ctx.fillRect(bx - 2, by + 14, 5, 8);
    ctx.fillRect(bx + w - 3, by + 14, 5, 8);
  }

  // Health bar above head
  const barW = 28;
  const barH = 3;
  const barX = bx + (w - barW) / 2;
  const barY = by - 8;
  ctx.fillStyle = '#333';
  ctx.fillRect(barX, barY, barW, barH);
  const hpRatio = player.getHP() / player.getMaxHP();
  ctx.fillStyle = hpRatio > 0.5 ? '#39ff14' : hpRatio > 0.25 ? '#ffff00' : '#ff4444';
  ctx.fillRect(barX, barY, barW * hpRatio, barH);
}
