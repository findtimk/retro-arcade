/**
 * Frogger canvas renderer.
 */
import { CELL, COLS, LANE_DEFS } from './lanes.js';

export const CANVAS_W = COLS * CELL;
export const CANVAS_H = LANE_DEFS.length * CELL + 20; // extra for timer bar

export function render(ctx, state) {
  const { lanes, frog, gameOver } = state;

  // Clear
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Draw lanes
  for (let i = 0; i < lanes.length; i++) {
    const lane = lanes[i];
    const y = i * CELL;

    switch (lane.type) {
      case 'home':
        ctx.fillStyle = '#1a3a1a';
        ctx.fillRect(0, y, CANVAS_W, CELL);
        // Draw home slots
        for (const slot of frog.getHomeSlots()) {
          const sx = slot.col * CELL;
          if (slot.filled) {
            ctx.fillStyle = '#39ff14';
            drawFrogAt(ctx, sx + 2, y + 2, CELL - 4);
          } else {
            ctx.fillStyle = '#0a2a0a';
            ctx.fillRect(sx + 2, y + 2, CELL - 4, CELL - 4);
          }
        }
        break;

      case 'river':
        ctx.fillStyle = '#000066';
        ctx.fillRect(0, y, CANVAS_W, CELL);
        for (const item of lane.items) {
          if (item.kind === 'log') {
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(item.x, y + 2, item.w, CELL - 4);
            ctx.fillStyle = '#A0522D';
            ctx.fillRect(item.x + 2, y + 4, item.w - 4, CELL - 8);
            // Log ends
            ctx.fillStyle = '#6B3410';
            ctx.fillRect(item.x, y + 2, 4, CELL - 4);
            ctx.fillRect(item.x + item.w - 4, y + 2, 4, CELL - 4);
          } else if (item.kind === 'turtle') {
            if (item.submerged) {
              // Show ripple
              ctx.fillStyle = 'rgba(0, 100, 200, 0.3)';
              for (let t = 0; t < item.w / CELL; t++) {
                ctx.beginPath();
                ctx.arc(item.x + t * CELL + CELL / 2, y + CELL / 2, 8, 0, Math.PI * 2);
                ctx.fill();
              }
            } else {
              ctx.fillStyle = '#228B22';
              for (let t = 0; t < item.w / CELL; t++) {
                const tx = item.x + t * CELL;
                // Turtle body (circle-ish)
                ctx.fillRect(tx + 4, y + 3, CELL - 8, CELL - 6);
                ctx.fillRect(tx + 6, y + 2, CELL - 12, CELL - 4);
                // Head
                ctx.fillStyle = '#1a6b1a';
                ctx.fillRect(tx + CELL / 2 - 2, y + 1, 4, 4);
                ctx.fillStyle = '#228B22';
              }
            }
          }
        }
        break;

      case 'safe':
        ctx.fillStyle = '#1a3a1a';
        ctx.fillRect(0, y, CANVAS_W, CELL);
        break;

      case 'road':
        ctx.fillStyle = '#333';
        ctx.fillRect(0, y, CANVAS_W, CELL);
        // Lane markings
        ctx.fillStyle = '#555';
        for (let lx = 0; lx < CANVAS_W; lx += 20) {
          ctx.fillRect(lx, y + CELL / 2, 8, 2);
        }
        for (const item of lane.items) {
          if (item.kind === 'car') {
            ctx.fillStyle = '#dd3333';
            ctx.fillRect(item.x + 2, y + 4, item.w - 4, CELL - 8);
            ctx.fillStyle = '#ffff00';
            ctx.fillRect(item.x + item.w - 6, y + 6, 3, 3);
            ctx.fillRect(item.x + item.w - 6, y + CELL - 9, 3, 3);
            // Windshield
            ctx.fillStyle = '#88ccff';
            ctx.fillRect(item.x + 6, y + 6, 6, CELL - 12);
          } else if (item.kind === 'truck') {
            ctx.fillStyle = '#ffaa00';
            ctx.fillRect(item.x + 2, y + 3, item.w - 4, CELL - 6);
            ctx.fillStyle = '#cc8800';
            ctx.fillRect(item.x + 4, y + 5, 10, CELL - 10);
            // Cab
            ctx.fillStyle = '#88ccff';
            ctx.fillRect(item.x + item.w - 12, y + 5, 8, CELL - 10);
          }
        }
        break;

      case 'start':
        ctx.fillStyle = '#1a3a1a';
        ctx.fillRect(0, y, CANVAS_W, CELL);
        break;
    }
  }

  // Draw frog
  if (!frog.isDead()) {
    drawFrogAt(ctx, frog.getX() + 2, frog.getY() + 2, CELL - 4);
  } else {
    // Death animation: red X
    const fx = frog.getX() + CELL / 2;
    const fy = frog.getY() + CELL / 2;
    ctx.strokeStyle = '#ff4444';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(fx - 8, fy - 8);
    ctx.lineTo(fx + 8, fy + 8);
    ctx.moveTo(fx + 8, fy - 8);
    ctx.lineTo(fx - 8, fy + 8);
    ctx.stroke();
    ctx.lineWidth = 1;
  }

  // Timer bar
  const timerY = CANVAS_H - 18;
  const timerRatio = Math.max(0, frog.getTimer() / frog.getTimerMax());
  ctx.fillStyle = '#333';
  ctx.fillRect(8, timerY, CANVAS_W - 16, 8);
  ctx.fillStyle = timerRatio > 0.3 ? '#39ff14' : '#ff4444';
  ctx.fillRect(8, timerY, (CANVAS_W - 16) * timerRatio, 8);

  // HUD
  ctx.fillStyle = '#fff';
  ctx.font = '7px "Press Start 2P"';
  ctx.fillText(`SCORE ${frog.getScore()}`, 4, CANVAS_H - 4);
  ctx.fillText(`LVL ${frog.getLevel()}`, CANVAS_W - 60, CANVAS_H - 4);

  // Lives
  for (let i = 0; i < frog.getLives(); i++) {
    drawFrogAt(ctx, CANVAS_W / 2 - 20 + i * 16, CANVAS_H - 14, 10);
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
    ctx.fillText('TAP TO RESTART', CANVAS_W / 2, CANVAS_H / 2 + 14);
    ctx.textAlign = 'left';
  }
}

function drawFrogAt(ctx, x, y, size) {
  const s = size;
  // Body
  ctx.fillStyle = '#39ff14';
  ctx.fillRect(x + s * 0.15, y + s * 0.15, s * 0.7, s * 0.7);
  // Eyes
  ctx.fillStyle = '#fff';
  ctx.fillRect(x, y, s * 0.25, s * 0.25);
  ctx.fillRect(x + s * 0.75, y, s * 0.25, s * 0.25);
  // Pupils
  ctx.fillStyle = '#000';
  ctx.fillRect(x + s * 0.08, y + s * 0.08, s * 0.1, s * 0.1);
  ctx.fillRect(x + s * 0.82, y + s * 0.08, s * 0.1, s * 0.1);
  // Legs
  ctx.fillStyle = '#2ecc2e';
  ctx.fillRect(x - s * 0.1, y + s * 0.7, s * 0.2, s * 0.2);
  ctx.fillRect(x + s * 0.9, y + s * 0.7, s * 0.2, s * 0.2);
}
