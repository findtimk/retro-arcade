/**
 * Double Dragon level data and camera.
 */

export const CANVAS_W = 384;
export const CANVAS_H = 256;
const GROUND_Y = 180;
const SKY_H = 80;

export const LEVELS = [
  {
    width: 1400,
    bgColor: '#1a1a2e',
    groundColor: '#444',
    buildings: [
      { x: 0, w: 120, h: 100, color: '#2a2a3e' },
      { x: 140, w: 80, h: 130, color: '#333348' },
      { x: 240, w: 100, h: 90, color: '#2a2a3e' },
      { x: 380, w: 140, h: 110, color: '#333348' },
      { x: 550, w: 90, h: 140, color: '#2a2a3e' },
      { x: 680, w: 110, h: 100, color: '#333348' },
      { x: 820, w: 130, h: 120, color: '#2a2a3e' },
      { x: 980, w: 100, h: 90, color: '#333348' },
      { x: 1100, w: 120, h: 130, color: '#2a2a3e' },
      { x: 1250, w: 150, h: 110, color: '#333348' },
    ],
    encounters: [
      { triggerX: 100, enemies: [
        { type: 'thug', x: 300 },
        { type: 'thug', x: 360 },
      ]},
      { triggerX: 400, enemies: [
        { type: 'thug', x: 600 },
        { type: 'thug', x: 660 },
        { type: 'knife', x: 720 },
      ]},
      { triggerX: 800, enemies: [
        { type: 'thug', x: 1000 },
        { type: 'knife', x: 1060 },
        { type: 'thug', x: 1100 },
      ]},
      { triggerX: 1100, enemies: [
        { type: 'bruiser', x: 1300 },
      ]},
    ],
  },
  {
    width: 1200,
    bgColor: '#1e1a0e',
    groundColor: '#555',
    buildings: [
      { x: 0, w: 160, h: 120, color: '#3a2a1a' },
      { x: 180, w: 100, h: 90, color: '#4a3a2a' },
      { x: 320, w: 130, h: 140, color: '#3a2a1a' },
      { x: 500, w: 90, h: 100, color: '#4a3a2a' },
      { x: 620, w: 140, h: 110, color: '#3a2a1a' },
      { x: 800, w: 120, h: 130, color: '#4a3a2a' },
      { x: 950, w: 150, h: 100, color: '#3a2a1a' },
      { x: 1100, w: 100, h: 120, color: '#4a3a2a' },
    ],
    encounters: [
      { triggerX: 80, enemies: [
        { type: 'thug', x: 280 },
        { type: 'knife', x: 340 },
      ]},
      { triggerX: 350, enemies: [
        { type: 'thug', x: 550 },
        { type: 'thug', x: 600 },
        { type: 'bruiser', x: 680 },
      ]},
      { triggerX: 700, enemies: [
        { type: 'knife', x: 900 },
        { type: 'knife', x: 960 },
        { type: 'thug', x: 1020 },
      ]},
      { triggerX: 950, enemies: [
        { type: 'bruiser', x: 1100 },
        { type: 'bruiser', x: 1150 },
      ]},
    ],
  },
];

export function createCamera() {
  let x = 0;
  let locked = false;

  function follow(playerX, levelWidth) {
    if (locked) return;
    const target = playerX - CANVAS_W / 3;
    x = Math.max(0, Math.min(target, levelWidth - CANVAS_W));
  }

  function lock() { locked = true; }
  function unlock() { locked = false; }

  return {
    follow,
    lock,
    unlock,
    getX: () => x,
    reset: () => { x = 0; locked = false; },
    GROUND_Y,
    SKY_H,
  };
}

export function drawLevel(ctx, level, cameraX) {
  // Sky
  ctx.fillStyle = level.bgColor;
  ctx.fillRect(0, 0, CANVAS_W, GROUND_Y);

  // Distant buildings (parallax)
  const parallax = 0.3;
  for (const b of level.buildings) {
    const bx = b.x - cameraX * parallax;
    if (bx + b.w < -50 || bx > CANVAS_W + 50) continue;
    ctx.fillStyle = b.color;
    ctx.fillRect(bx, GROUND_Y - b.h, b.w, b.h);
    // Windows
    ctx.fillStyle = 'rgba(255, 200, 50, 0.3)';
    for (let wy = GROUND_Y - b.h + 10; wy < GROUND_Y - 10; wy += 18) {
      for (let wx = bx + 8; wx < bx + b.w - 8; wx += 16) {
        if (Math.random() > 0.3 || true) {
          ctx.fillRect(wx, wy, 6, 8);
        }
      }
    }
  }

  // Ground
  ctx.fillStyle = level.groundColor;
  ctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y);

  // Ground detail lines
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let gx = -cameraX % 40; gx < CANVAS_W; gx += 40) {
    ctx.fillRect(gx, GROUND_Y + 2, 20, 1);
  }
}
