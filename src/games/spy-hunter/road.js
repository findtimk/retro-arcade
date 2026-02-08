/**
 * Scrolling road for Spy Hunter.
 */

export const CANVAS_W = 280;
export const CANVAS_H = 480;

const ROAD_W = 160;
const STRIPE_H = 30;
const STRIPE_GAP = 20;
const TREE_COLORS = ['#0a5a0a', '#0a4a0a', '#085808'];

export function createRoad() {
  let scrollOffset = 0;
  let roadCenterX = CANVAS_W / 2;
  let targetCenterX = CANVAS_W / 2;
  let curveTimer = 0;
  let curveInterval = 3000 + Math.random() * 4000;
  let speed = 200;

  // Trees on sides
  const trees = [];
  for (let i = 0; i < 20; i++) {
    trees.push({
      x: Math.random() < 0.5 ? Math.random() * 40 : CANVAS_W - Math.random() * 40,
      y: Math.random() * CANVAS_H,
      size: 8 + Math.random() * 12,
      color: TREE_COLORS[Math.floor(Math.random() * TREE_COLORS.length)],
    });
  }

  function update(dt) {
    scrollOffset += speed * (dt / 1000);

    // Road curves
    curveTimer += dt;
    if (curveTimer >= curveInterval) {
      curveTimer = 0;
      curveInterval = 3000 + Math.random() * 4000;
      targetCenterX = CANVAS_W / 2 + (Math.random() - 0.5) * 60;
    }
    roadCenterX += (targetCenterX - roadCenterX) * 0.002 * dt;

    // Scroll trees
    for (const tree of trees) {
      tree.y += speed * (dt / 1000);
      if (tree.y > CANVAS_H + 20) {
        tree.y = -20;
        const side = Math.random() < 0.5 ? 'left' : 'right';
        const roadLeft = roadCenterX - ROAD_W / 2;
        const roadRight = roadCenterX + ROAD_W / 2;
        tree.x = side === 'left'
          ? Math.random() * (roadLeft - 10)
          : roadRight + 10 + Math.random() * (CANVAS_W - roadRight - 10);
        tree.size = 8 + Math.random() * 12;
      }
    }
  }

  function draw(ctx) {
    // Grass background
    ctx.fillStyle = '#1a5a1a';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Road
    const roadLeft = roadCenterX - ROAD_W / 2;
    ctx.fillStyle = '#444';
    ctx.fillRect(roadLeft, 0, ROAD_W, CANVAS_H);

    // Road edges
    ctx.fillStyle = '#fff';
    ctx.fillRect(roadLeft, 0, 2, CANVAS_H);
    ctx.fillRect(roadLeft + ROAD_W - 2, 0, 2, CANVAS_H);

    // Center stripe (dashed)
    ctx.fillStyle = '#ffff00';
    const stripeTotal = STRIPE_H + STRIPE_GAP;
    const off = scrollOffset % stripeTotal;
    for (let y = -stripeTotal + off; y < CANVAS_H; y += stripeTotal) {
      ctx.fillRect(roadCenterX - 1, y, 2, STRIPE_H);
    }

    // Lane dividers (faint)
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    const q1 = roadLeft + ROAD_W * 0.25;
    const q3 = roadLeft + ROAD_W * 0.75;
    for (let y = -stripeTotal + off; y < CANVAS_H; y += stripeTotal) {
      ctx.fillRect(q1 - 0.5, y, 1, STRIPE_H * 0.6);
      ctx.fillRect(q3 - 0.5, y, 1, STRIPE_H * 0.6);
    }

    // Trees
    for (const tree of trees) {
      ctx.fillStyle = tree.color;
      ctx.beginPath();
      ctx.arc(tree.x, tree.y, tree.size / 2, 0, Math.PI * 2);
      ctx.fill();
      // Trunk
      ctx.fillStyle = '#4a3520';
      ctx.fillRect(tree.x - 2, tree.y + tree.size / 2 - 2, 4, 6);
    }
  }

  return {
    update,
    draw,
    getRoadLeft: () => roadCenterX - ROAD_W / 2,
    getRoadRight: () => roadCenterX + ROAD_W / 2,
    getRoadCenter: () => roadCenterX,
    getSpeed: () => speed,
    setSpeed: (s) => { speed = s; },
    ROAD_W,
  };
}
