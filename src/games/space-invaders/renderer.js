/**
 * Space Invaders canvas renderer.
 */
import { drawAlien } from './aliens.js';
import { drawShip } from './player.js';

export const CANVAS_W = 320;
export const CANVAS_H = 400;

export function render(ctx, state) {
  const { alienGrid, player, shields, alienBullets, mystery, score, wave, gameOver } = state;

  // Clear
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Ground line
  ctx.fillStyle = '#39ff14';
  ctx.fillRect(0, CANVAS_H - 16, CANVAS_W, 1);

  // Shields
  for (const shield of shields) {
    shield.draw(ctx);
  }

  // Aliens
  const animFrame = alienGrid.getAnimFrame();
  for (const alien of alienGrid.aliens) {
    if (!alien.alive) continue;
    drawAlien(ctx, alien, animFrame);
  }

  // Mystery ship
  if (mystery && mystery.active) {
    ctx.fillStyle = '#ff00ff';
    const mx = mystery.x;
    const my = mystery.y;
    ctx.fillRect(mx + 4, my, 12, 4);
    ctx.fillRect(mx + 2, my + 4, 16, 4);
    ctx.fillRect(mx, my + 8, 20, 3);
    ctx.fillRect(mx + 2, my + 11, 3, 2);
    ctx.fillRect(mx + 8, my + 11, 4, 2);
    ctx.fillRect(mx + 15, my + 11, 3, 2);
  }

  // Player
  if (!player.isDead()) {
    drawShip(ctx, player.getX(), player.getY(), player.isInvincible());
  }

  // Player bullet
  const pb = player.getBullet();
  if (pb) {
    ctx.fillStyle = '#fff';
    ctx.fillRect(pb.x, pb.y, pb.w, pb.h);
  }

  // Alien bullets
  ctx.fillStyle = '#ff4444';
  for (const b of alienBullets) {
    ctx.fillRect(b.x, b.y, 2, 6);
  }

  // HUD
  ctx.fillStyle = '#fff';
  ctx.font = '8px "Press Start 2P"';
  ctx.fillText(`SCORE ${score}`, 8, 12);
  ctx.fillText(`WAVE ${wave}`, CANVAS_W - 80, 12);

  // Lives
  for (let i = 0; i < player.getLives(); i++) {
    const lx = 8 + i * 22;
    const ly = CANVAS_H - 10;
    ctx.fillStyle = '#39ff14';
    ctx.fillRect(lx + 3, ly + 1, 12, 5);
    ctx.fillRect(lx + 7, ly - 1, 4, 2);
    ctx.fillRect(lx, ly + 4, 3, 3);
    ctx.fillRect(lx + 15, ly + 4, 3, 3);
  }

  // Game over overlay
  if (gameOver) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, CANVAS_H / 2 - 30, CANVAS_W, 60);
    ctx.fillStyle = '#ff4444';
    ctx.font = '12px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', CANVAS_W / 2, CANVAS_H / 2 - 4);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '7px "Press Start 2P"';
    ctx.fillText('TAP TO RESTART', CANVAS_W / 2, CANVAS_H / 2 + 16);
    ctx.textAlign = 'left';
  }
}
