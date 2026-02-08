/**
 * Alien grid formation, movement, and shooting.
 */

const ALIEN_ROWS = 5;
const ALIEN_COLS = 11;
const ALIEN_W = 16;
const ALIEN_H = 12;
const ALIEN_SPACING_X = 24;
const ALIEN_SPACING_Y = 20;
const BASE_STEP_INTERVAL = 600;
const MIN_STEP_INTERVAL = 80;
const DROP_AMOUNT = 12;
const SHOOT_BASE_INTERVAL = 1500;

// Pixel art patterns for 3 alien types (each row is a bit pattern)
// Type 0 (top row): small
const ALIEN_SPRITES = [
  // Type 0 - small (top row)
  [
    [0,0,0,1,1,0,0,0],
    [0,1,1,1,1,1,1,0],
    [1,1,0,1,1,0,1,1],
    [1,1,1,1,1,1,1,1],
    [0,1,0,1,1,0,1,0],
    [1,0,1,0,0,1,0,1],
  ],
  // Type 0 alt frame
  [
    [0,0,0,1,1,0,0,0],
    [0,1,1,1,1,1,1,0],
    [1,1,0,1,1,0,1,1],
    [1,1,1,1,1,1,1,1],
    [0,0,1,0,0,1,0,0],
    [0,1,0,1,1,0,1,0],
  ],
  // Type 1 - medium (rows 2-3)
  [
    [0,1,0,0,0,0,1,0],
    [0,0,1,0,0,1,0,0],
    [0,1,1,1,1,1,1,0],
    [1,1,0,1,1,0,1,1],
    [1,1,1,1,1,1,1,1],
    [1,0,1,1,1,1,0,1],
  ],
  // Type 1 alt
  [
    [0,1,0,0,0,0,1,0],
    [1,0,1,0,0,1,0,1],
    [1,1,1,1,1,1,1,1],
    [1,1,0,1,1,0,1,1],
    [0,1,1,1,1,1,1,0],
    [0,0,1,0,0,1,0,0],
  ],
  // Type 2 - large (rows 4-5)
  [
    [0,0,1,1,1,1,0,0],
    [1,1,1,1,1,1,1,1],
    [1,1,0,1,1,0,1,1],
    [1,1,1,1,1,1,1,1],
    [0,1,1,0,0,1,1,0],
    [1,1,0,0,0,0,1,1],
  ],
  // Type 2 alt
  [
    [0,0,1,1,1,1,0,0],
    [1,1,1,1,1,1,1,1],
    [1,1,0,1,1,0,1,1],
    [1,1,1,1,1,1,1,1],
    [0,0,1,1,1,1,0,0],
    [0,1,1,0,0,1,1,0],
  ],
];

const ALIEN_COLORS = ['#ff4444', '#ff8800', '#ffff00', '#39ff14', '#00ffff'];

export function createAlienGrid(startX, startY) {
  const aliens = [];
  for (let r = 0; r < ALIEN_ROWS; r++) {
    for (let c = 0; c < ALIEN_COLS; c++) {
      aliens.push({
        row: r,
        col: c,
        x: startX + c * ALIEN_SPACING_X,
        y: startY + r * ALIEN_SPACING_Y,
        alive: true,
        type: r === 0 ? 0 : r <= 2 ? 1 : 2,
      });
    }
  }

  let direction = 1; // 1 = right, -1 = left
  let stepTimer = 0;
  let animFrame = 0;
  let shootTimer = 0;

  function getStepInterval() {
    const aliveCount = aliens.filter(a => a.alive).length;
    const total = ALIEN_ROWS * ALIEN_COLS;
    const ratio = aliveCount / total;
    return Math.max(MIN_STEP_INTERVAL, BASE_STEP_INTERVAL * ratio);
  }

  function step(canvasWidth) {
    animFrame = 1 - animFrame;

    // Check if any alive alien is at the edge
    let needDrop = false;
    for (const a of aliens) {
      if (!a.alive) continue;
      const nextX = a.x + direction * 4;
      if (nextX < 4 || nextX + ALIEN_W > canvasWidth - 4) {
        needDrop = true;
        break;
      }
    }

    if (needDrop) {
      direction *= -1;
      for (const a of aliens) {
        if (a.alive) a.y += DROP_AMOUNT;
      }
    } else {
      for (const a of aliens) {
        if (a.alive) a.x += direction * 4;
      }
    }
  }

  function getShootingAlien() {
    // Pick a random column that has alive aliens, shoot from the bottom-most
    const aliveCols = {};
    for (const a of aliens) {
      if (!a.alive) continue;
      if (!aliveCols[a.col] || a.row > aliveCols[a.col].row) {
        aliveCols[a.col] = a;
      }
    }
    const candidates = Object.values(aliveCols);
    if (candidates.length === 0) return null;
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  function update(dt, canvasWidth) {
    stepTimer += dt;
    const interval = getStepInterval();
    if (stepTimer >= interval) {
      stepTimer -= interval;
      step(canvasWidth);
    }

    // Shooting
    shootTimer += dt;
    const aliveCount = aliens.filter(a => a.alive).length;
    const shootInterval = Math.max(400, SHOOT_BASE_INTERVAL - (55 - aliveCount) * 15);
    let bullet = null;
    if (shootTimer >= shootInterval) {
      shootTimer = 0;
      const shooter = getShootingAlien();
      if (shooter) {
        bullet = {
          x: shooter.x + ALIEN_W / 2,
          y: shooter.y + ALIEN_H,
        };
      }
    }
    return bullet;
  }

  function getLowestY() {
    let max = 0;
    for (const a of aliens) {
      if (a.alive && a.y + ALIEN_H > max) max = a.y + ALIEN_H;
    }
    return max;
  }

  return {
    aliens,
    update,
    getLowestY,
    getAnimFrame: () => animFrame,
    getAliveCount: () => aliens.filter(a => a.alive).length,
    ALIEN_W,
    ALIEN_H,
    ALIEN_SPRITES,
    ALIEN_COLORS,
  };
}

export function drawAlien(ctx, alien, animFrame) {
  const spriteIdx = alien.type * 2 + animFrame;
  const sprite = ALIEN_SPRITES[spriteIdx];
  const color = ALIEN_COLORS[alien.row];
  const px = 2;

  ctx.fillStyle = color;
  for (let r = 0; r < sprite.length; r++) {
    for (let c = 0; c < sprite[r].length; c++) {
      if (sprite[r][c]) {
        ctx.fillRect(alien.x + c * px, alien.y + r * px, px, px);
      }
    }
  }
}
