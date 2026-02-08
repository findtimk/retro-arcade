/**
 * Player ship for Space Invaders.
 */

export const SHIP_W = 18;
export const SHIP_H = 10;
const SHIP_SPEED = 150;
const BULLET_SPEED = 300;
const RESPAWN_TIME = 1500;

export function createPlayer(canvasWidth, canvasHeight) {
  let x = canvasWidth / 2 - SHIP_W / 2;
  const y = canvasHeight - 30;
  let lives = 3;
  let bullet = null;
  let invincible = 0;
  let dead = false;
  let deadTimer = 0;

  function move(dt, dir) {
    if (dead) return;
    x += dir * SHIP_SPEED * (dt / 1000);
    if (x < 4) x = 4;
    if (x + SHIP_W > canvasWidth - 4) x = canvasWidth - 4 - SHIP_W;
  }

  function shoot() {
    if (dead || bullet) return null;
    bullet = { x: x + SHIP_W / 2 - 1, y: y - 2, w: 2, h: 6 };
    return bullet;
  }

  function updateBullet(dt) {
    if (!bullet) return;
    bullet.y -= BULLET_SPEED * (dt / 1000);
    if (bullet.y + bullet.h < 0) {
      bullet = null;
    }
  }

  function removeBullet() {
    bullet = null;
  }

  function hit() {
    if (invincible > 0) return false;
    lives--;
    dead = true;
    deadTimer = 0;
    bullet = null;
    return true;
  }

  function update(dt) {
    if (invincible > 0) invincible -= dt;
    if (dead) {
      deadTimer += dt;
      if (deadTimer >= RESPAWN_TIME) {
        dead = false;
        invincible = 1500;
        x = canvasWidth / 2 - SHIP_W / 2;
      }
    }
    updateBullet(dt);
  }

  return {
    move,
    shoot,
    removeBullet,
    hit,
    update,
    getX: () => x,
    getY: () => y,
    getBullet: () => bullet,
    getLives: () => lives,
    isDead: () => dead,
    isInvincible: () => invincible > 0,
    SHIP_W,
    SHIP_H,
  };
}

export function drawShip(ctx, x, y, invincible) {
  if (invincible && Math.floor(Date.now() / 100) % 2 === 0) return;

  ctx.fillStyle = '#39ff14';
  // Body
  ctx.fillRect(x + 2, y + 4, SHIP_W - 4, SHIP_H - 4);
  // Top
  ctx.fillRect(x + 6, y + 2, SHIP_W - 12, 2);
  // Cannon
  ctx.fillRect(x + SHIP_W / 2 - 1, y, 2, 4);
  // Wings
  ctx.fillRect(x, y + SHIP_H - 4, 3, 4);
  ctx.fillRect(x + SHIP_W - 3, y + SHIP_H - 4, 3, 4);
}
