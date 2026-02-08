/**
 * Destructible shields for Space Invaders.
 * Each shield is a pixel grid that gets destroyed on bullet impact.
 */

const SHIELD_W = 28;
const SHIELD_H = 20;
const PX = 2;

// Shield shape template (1 = filled, 0 = empty)
const TEMPLATE = [
  [0,0,0,1,1,1,1,1,1,1,1,1,1,0,0,0],
  [0,0,1,1,1,1,1,1,1,1,1,1,1,1,0,0],
  [0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,1,1,1,1,0,0,0,0,0,0,1,1,1,1,1],
  [1,1,1,1,0,0,0,0,0,0,0,0,1,1,1,1],
  [1,1,1,0,0,0,0,0,0,0,0,0,0,1,1,1],
];

export function createShield(x, y) {
  // Copy template
  const pixels = TEMPLATE.map(row => [...row]);

  function checkBullet(bx, by, bw, bh, radius = 3) {
    let hit = false;
    for (let r = 0; r < pixels.length; r++) {
      for (let c = 0; c < pixels[r].length; c++) {
        if (!pixels[r][c]) continue;
        const px_x = x + c * PX;
        const px_y = y + r * PX;
        if (bx + bw > px_x && bx < px_x + PX && by + bh > px_y && by < px_y + PX) {
          // Destroy a small area around impact
          for (let dr = -radius; dr <= radius; dr++) {
            for (let dc = -radius; dc <= radius; dc++) {
              const nr = r + dr;
              const nc = c + dc;
              if (nr >= 0 && nr < pixels.length && nc >= 0 && nc < pixels[0].length) {
                if (Math.abs(dr) + Math.abs(dc) <= radius + 1 && Math.random() < 0.7) {
                  pixels[nr][nc] = 0;
                }
              }
            }
          }
          hit = true;
        }
      }
    }
    return hit;
  }

  function checkAlienOverlap(ax, ay, aw, ah) {
    for (let r = 0; r < pixels.length; r++) {
      for (let c = 0; c < pixels[r].length; c++) {
        if (!pixels[r][c]) continue;
        const px_x = x + c * PX;
        const px_y = y + r * PX;
        if (ax + aw > px_x && ax < px_x + PX && ay + ah > px_y && ay < px_y + PX) {
          pixels[r][c] = 0;
        }
      }
    }
  }

  function draw(ctx) {
    ctx.fillStyle = '#39ff14';
    for (let r = 0; r < pixels.length; r++) {
      for (let c = 0; c < pixels[r].length; c++) {
        if (pixels[r][c]) {
          ctx.fillRect(x + c * PX, y + r * PX, PX, PX);
        }
      }
    }
  }

  return { checkBullet, checkAlienOverlap, draw, x, y, w: SHIELD_W, h: SHIELD_H };
}
