/**
 * Double Dragon canvas renderer.
 */
import { drawPlayer } from './player.js';
import { drawEnemy as drawEnemySprite } from './enemies.js';
import { drawLevel, CANVAS_W, CANVAS_H } from './level.js';

export { CANVAS_W, CANVAS_H };

export function render(ctx, state) {
  const { level, camera, player, activeEnemies, currentLevel, gameOver, victory } = state;

  const cameraX = camera.getX();

  // Draw level background
  drawLevel(ctx, level, cameraX);

  // Draw enemies
  for (const enemy of activeEnemies) {
    drawEnemySprite(ctx, enemy, cameraX);
  }

  // Draw player
  drawPlayer(ctx, player, cameraX);

  // HUD background
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(0, 0, CANVAS_W, 18);

  // Score
  ctx.fillStyle = '#fff';
  ctx.font = '7px "Press Start 2P"';
  ctx.fillText(`${player.getScore()}`, 4, 12);

  // Level indicator
  ctx.fillStyle = '#ffff00';
  ctx.textAlign = 'center';
  ctx.fillText(`STAGE ${currentLevel + 1}`, CANVAS_W / 2, 12);
  ctx.textAlign = 'left';

  // HP bar
  const hpBarW = 60;
  const hpBarH = 6;
  const hpBarX = CANVAS_W - hpBarW - 6;
  const hpBarY = 6;
  ctx.fillStyle = '#333';
  ctx.fillRect(hpBarX, hpBarY, hpBarW, hpBarH);
  const hpRatio = player.getHP() / player.getMaxHP();
  ctx.fillStyle = hpRatio > 0.5 ? '#39ff14' : hpRatio > 0.25 ? '#ffff00' : '#ff4444';
  ctx.fillRect(hpBarX, hpBarY, hpBarW * hpRatio, hpBarH);
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.strokeRect(hpBarX, hpBarY, hpBarW, hpBarH);

  // "GO!" indicator when path is clear
  if (!state.encounterActive && !gameOver && !victory) {
    ctx.fillStyle = '#ffff00';
    ctx.font = '10px "Press Start 2P"';
    ctx.textAlign = 'center';
    const goAlpha = (Math.sin(Date.now() * 0.005) + 1) / 2;
    ctx.globalAlpha = goAlpha;
    ctx.fillText('GO \u2192', CANVAS_W - 40, CANVAS_H / 2);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }

  // Game over
  if (gameOver) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, CANVAS_H / 2 - 30, CANVAS_W, 60);
    ctx.fillStyle = '#ff4444';
    ctx.font = '10px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', CANVAS_W / 2, CANVAS_H / 2 - 4);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '7px "Press Start 2P"';
    ctx.fillText('TAP TO RESTART', CANVAS_W / 2, CANVAS_H / 2 + 16);
    ctx.textAlign = 'left';
  }

  // Victory
  if (victory) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, CANVAS_H / 2 - 30, CANVAS_W, 60);
    ctx.fillStyle = '#39ff14';
    ctx.font = '10px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.fillText('VICTORY!', CANVAS_W / 2, CANVAS_H / 2 - 4);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '7px "Press Start 2P"';
    ctx.fillText(`SCORE: ${player.getScore()}`, CANVAS_W / 2, CANVAS_H / 2 + 16);
    ctx.textAlign = 'left';
  }
}
