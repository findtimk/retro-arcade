/**
 * Spy Hunter canvas renderer.
 */
import { drawPlayerCar } from './player-car.js';
import { drawEnemy, drawWeaponVan } from './enemies.js';

export function render(ctx, state) {
  const { road, player, enemyMgr, canvasW, canvasH, gameOver } = state;

  // Road draws its own background
  road.draw(ctx);

  // Oil slicks
  ctx.fillStyle = 'rgba(20, 20, 20, 0.7)';
  for (const oil of player.getOilSlicks()) {
    ctx.beginPath();
    ctx.ellipse(oil.x + oil.w / 2, oil.y + oil.h / 2, oil.w / 2, oil.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Smoke clouds
  for (const smoke of player.getSmokeClouds()) {
    const alpha = Math.min(0.6, smoke.life / 4000);
    ctx.fillStyle = `rgba(180, 180, 180, ${alpha})`;
    ctx.beginPath();
    ctx.ellipse(smoke.x + smoke.w / 2, smoke.y + smoke.h / 2, smoke.w / 2, smoke.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Weapon van
  const van = enemyMgr.getWeaponVan();
  if (van && van.active) {
    drawWeaponVan(ctx, van);
  }

  // Enemies
  for (const enemy of enemyMgr.enemies) {
    if (enemy.active || enemy.spinOut > 0) {
      drawEnemy(ctx, enemy);
    }
  }

  // Player car
  drawPlayerCar(ctx, player.getX(), player.getY(), player.isInvincible());

  // Player bullets
  ctx.fillStyle = '#fff';
  for (const b of player.getBullets()) {
    ctx.fillRect(b.x, b.y, b.w, b.h);
  }

  // HUD background
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(0, 0, canvasW, 20);

  // Score
  ctx.fillStyle = '#fff';
  ctx.font = '7px "Press Start 2P"';
  ctx.fillText(`${player.getScore()}`, 4, 13);

  // Weapon
  const wep = player.getWeapon();
  const ammo = player.getAmmo();
  let wepText = 'GUN';
  if (wep === 'oil') wepText = `OIL:${ammo.oil}`;
  else if (wep === 'smoke') wepText = `SMK:${ammo.smoke}`;
  ctx.fillStyle = wep === 'gun' ? '#aaa' : '#ffff00';
  ctx.textAlign = 'right';
  ctx.fillText(wepText, canvasW - 4, 13);
  ctx.textAlign = 'left';

  // Lives
  ctx.fillStyle = '#4488ff';
  for (let i = 0; i < player.getLives(); i++) {
    ctx.fillRect(canvasW / 2 - 20 + i * 14, 6, 8, 10);
  }

  // Game over
  if (gameOver) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, canvasH / 2 - 30, canvasW, 60);
    ctx.fillStyle = '#ff4444';
    ctx.font = '10px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', canvasW / 2, canvasH / 2 - 4);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '7px "Press Start 2P"';
    ctx.fillText('TAP TO RESTART', canvasW / 2, canvasH / 2 + 16);
    ctx.textAlign = 'left';
  }
}
