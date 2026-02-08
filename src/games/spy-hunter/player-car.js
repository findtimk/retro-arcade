/**
 * Player car for Spy Hunter.
 */

export const CAR_W = 20;
export const CAR_H = 32;
const STEER_SPEED = 180;
const BULLET_SPEED = 400;
const BULLET_COOLDOWN = 200;
const OIL_COOLDOWN = 2000;
const SMOKE_COOLDOWN = 3000;
const INVINCIBLE_TIME = 2000;

export function createPlayerCar(canvasW, canvasH) {
  let x = canvasW / 2 - CAR_W / 2;
  const y = canvasH - 80;
  let lives = 3;
  let score = 0;
  let weapon = 'gun'; // 'gun', 'oil', 'smoke'
  let weaponAmmo = { oil: 0, smoke: 0 };
  let invincible = INVINCIBLE_TIME;
  let bullets = [];
  let oilSlicks = [];
  let smokeClouds = [];
  let bulletCooldown = 0;

  function steer(dt, dir, roadLeft, roadRight) {
    x += dir * STEER_SPEED * (dt / 1000);
    if (x < roadLeft + 2) x = roadLeft + 2;
    if (x + CAR_W > roadRight - 2) x = roadRight - 2 - CAR_W;
  }

  function fire() {
    if (bulletCooldown > 0) return false;
    if (weapon === 'gun') {
      bullets.push({ x: x + CAR_W / 2 - 1, y: y - 4, w: 2, h: 6 });
      bulletCooldown = BULLET_COOLDOWN;
      return true;
    } else if (weapon === 'oil' && weaponAmmo.oil > 0) {
      oilSlicks.push({ x: x + CAR_W / 2 - 6, y: y + CAR_H + 4, w: 12, h: 8, life: 5000 });
      weaponAmmo.oil--;
      bulletCooldown = OIL_COOLDOWN;
      if (weaponAmmo.oil <= 0) weapon = 'gun';
      return true;
    } else if (weapon === 'smoke' && weaponAmmo.smoke > 0) {
      smokeClouds.push({ x: x + CAR_W / 2 - 10, y: y + CAR_H + 4, w: 20, h: 16, life: 4000 });
      weaponAmmo.smoke--;
      bulletCooldown = SMOKE_COOLDOWN;
      if (weaponAmmo.smoke <= 0) weapon = 'gun';
      return true;
    }
    return false;
  }

  function switchWeapon() {
    const weapons = ['gun'];
    if (weaponAmmo.oil > 0) weapons.push('oil');
    if (weaponAmmo.smoke > 0) weapons.push('smoke');
    const idx = weapons.indexOf(weapon);
    weapon = weapons[(idx + 1) % weapons.length];
  }

  function pickupWeapon(type) {
    if (type === 'oil') {
      weaponAmmo.oil += 3;
      weapon = 'oil';
    } else if (type === 'smoke') {
      weaponAmmo.smoke += 2;
      weapon = 'smoke';
    }
  }

  function hit() {
    if (invincible > 0) return false;
    lives--;
    invincible = INVINCIBLE_TIME;
    bullets = [];
    return true;
  }

  function addScore(pts) {
    score += pts;
  }

  function update(dt, roadSpeed) {
    if (invincible > 0) invincible -= dt;
    if (bulletCooldown > 0) bulletCooldown -= dt;

    // Move bullets
    for (let i = bullets.length - 1; i >= 0; i--) {
      bullets[i].y -= BULLET_SPEED * (dt / 1000);
      if (bullets[i].y < -10) bullets.splice(i, 1);
    }

    // Oil slicks scroll down (they stay on the road)
    for (let i = oilSlicks.length - 1; i >= 0; i--) {
      oilSlicks[i].y += roadSpeed * (dt / 1000);
      oilSlicks[i].life -= dt;
      if (oilSlicks[i].life <= 0 || oilSlicks[i].y > 600) oilSlicks.splice(i, 1);
    }

    // Smoke clouds
    for (let i = smokeClouds.length - 1; i >= 0; i--) {
      smokeClouds[i].y += roadSpeed * (dt / 1000) * 0.5;
      smokeClouds[i].life -= dt;
      smokeClouds[i].w += dt * 0.005;
      smokeClouds[i].h += dt * 0.003;
      if (smokeClouds[i].life <= 0 || smokeClouds[i].y > 600) smokeClouds.splice(i, 1);
    }
  }

  return {
    steer,
    fire,
    switchWeapon,
    pickupWeapon,
    hit,
    addScore,
    update,
    getX: () => x,
    getY: () => y,
    getLives: () => lives,
    getScore: () => score,
    getWeapon: () => weapon,
    getAmmo: () => weaponAmmo,
    getBullets: () => bullets,
    getOilSlicks: () => oilSlicks,
    getSmokeClouds: () => smokeClouds,
    isInvincible: () => invincible > 0,
    removeBullet: (i) => bullets.splice(i, 1),
    CAR_W,
    CAR_H,
  };
}

export function drawPlayerCar(ctx, x, y, invincible) {
  if (invincible && Math.floor(Date.now() / 100) % 2 === 0) return;

  // Body
  ctx.fillStyle = '#4488ff';
  ctx.fillRect(x + 3, y + 2, CAR_W - 6, CAR_H - 4);

  // Hood
  ctx.fillStyle = '#3366dd';
  ctx.fillRect(x + 5, y, CAR_W - 10, 6);

  // Windshield
  ctx.fillStyle = '#88ccff';
  ctx.fillRect(x + 5, y + 8, CAR_W - 10, 6);

  // Wheels
  ctx.fillStyle = '#222';
  ctx.fillRect(x, y + 4, 3, 8);
  ctx.fillRect(x + CAR_W - 3, y + 4, 3, 8);
  ctx.fillRect(x, y + CAR_H - 12, 3, 8);
  ctx.fillRect(x + CAR_W - 3, y + CAR_H - 12, 3, 8);

  // Gun barrel
  ctx.fillStyle = '#888';
  ctx.fillRect(x + CAR_W / 2 - 1, y - 3, 2, 5);
}
