import { unlockAudio, sfx } from './shared/audio.js';

const GAMES = [
  { id: 'tetris', name: 'TETRIS', color: '#00ffff', year: '1984' },
  { id: 'space-invaders', name: 'SPACE\nINVADERS', color: '#39ff14', year: '1978' },
  { id: 'frogger', name: 'FROGGER', color: '#ffff00', year: '1981' },
  { id: 'spy-hunter', name: 'SPY\nHUNTER', color: '#ff00ff', year: '1983' },
  { id: 'double-dragon', name: 'DOUBLE\nDRAGON', color: '#ff4444', year: '1987' },
];

function drawGameIcon(canvas, gameId) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  switch (gameId) {
    case 'tetris': {
      const s = 10;
      const pieces = [
        { blocks: [[0,0],[1,0],[2,0],[3,0]], color: '#00ffff' },
        { blocks: [[5,1],[6,1],[5,2],[6,2]], color: '#ffff00' },
        { blocks: [[1,3],[2,3],[2,2],[3,2]], color: '#39ff14' },
        { blocks: [[0,4],[0,5],[1,5],[2,5]], color: '#ff8800' },
      ];
      const ox = (w - 7 * s) / 2;
      const oy = (h - 6 * s) / 2;
      for (const p of pieces) {
        ctx.fillStyle = p.color;
        for (const [bx, by] of p.blocks) {
          ctx.fillRect(ox + bx * s, oy + by * s, s - 1, s - 1);
        }
      }
      break;
    }
    case 'space-invaders': {
      const px = 3;
      const pattern = [
        [0,0,1,0,0,0,0,0,1,0,0],
        [0,0,0,1,0,0,0,1,0,0,0],
        [0,0,1,1,1,1,1,1,1,0,0],
        [0,1,1,0,1,1,1,0,1,1,0],
        [1,1,1,1,1,1,1,1,1,1,1],
        [1,0,1,1,1,1,1,1,1,0,1],
        [1,0,1,0,0,0,0,0,1,0,1],
        [0,0,0,1,1,0,1,1,0,0,0],
      ];
      const ox = (w - 11 * px) / 2;
      const oy = (h - 8 * px) / 2;
      ctx.fillStyle = '#39ff14';
      for (let r = 0; r < pattern.length; r++) {
        for (let c = 0; c < pattern[r].length; c++) {
          if (pattern[r][c]) ctx.fillRect(ox + c * px, oy + r * px, px, px);
        }
      }
      break;
    }
    case 'frogger': {
      // Simple frog
      const s = 4;
      ctx.fillStyle = '#39ff14';
      const ox = w / 2 - 3 * s;
      const oy = h / 2 - 3 * s;
      // Body
      ctx.fillRect(ox + s, oy + s, 4 * s, 4 * s);
      // Eyes
      ctx.fillRect(ox, oy, s, s);
      ctx.fillRect(ox + 5 * s, oy, s, s);
      // Legs
      ctx.fillRect(ox - s, oy + 4 * s, s, s);
      ctx.fillRect(ox + 6 * s, oy + 4 * s, s, s);
      ctx.fillStyle = '#000';
      ctx.fillRect(ox + s, oy + 2 * s, s, s);
      ctx.fillRect(ox + 4 * s, oy + 2 * s, s, s);
      break;
    }
    case 'spy-hunter': {
      // Simple car top-down
      ctx.fillStyle = '#ff00ff';
      const cx = w / 2;
      const cy = h / 2;
      ctx.fillRect(cx - 6, cy - 12, 12, 24);
      ctx.fillRect(cx - 8, cy - 4, 16, 10);
      ctx.fillStyle = '#880088';
      ctx.fillRect(cx - 4, cy - 10, 8, 6);
      // Wheels
      ctx.fillStyle = '#fff';
      ctx.fillRect(cx - 9, cy - 8, 2, 5);
      ctx.fillRect(cx + 7, cy - 8, 2, 5);
      ctx.fillRect(cx - 9, cy + 4, 2, 5);
      ctx.fillRect(cx + 7, cy + 4, 2, 5);
      break;
    }
    case 'double-dragon': {
      // Simple fighter
      ctx.fillStyle = '#ff4444';
      const cx = w / 2;
      const cy = h / 2;
      // Head
      ctx.fillRect(cx - 4, cy - 12, 8, 8);
      // Body
      ctx.fillRect(cx - 6, cy - 4, 12, 12);
      // Arms
      ctx.fillRect(cx - 12, cy - 2, 6, 4);
      ctx.fillRect(cx + 6, cy - 2, 6, 4);
      // Legs
      ctx.fillStyle = '#aa2222';
      ctx.fillRect(cx - 5, cy + 8, 4, 8);
      ctx.fillRect(cx + 1, cy + 8, 4, 8);
      // Fist extended
      ctx.fillStyle = '#ffcc88';
      ctx.fillRect(cx + 12, cy - 3, 5, 5);
      break;
    }
  }
}

function createStarfield(container) {
  const canvas = document.createElement('canvas');
  canvas.className = 'starfield';
  canvas.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;z-index:0;';
  container.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  const stars = [];
  let w, h;

  function resize() {
    w = canvas.width = container.offsetWidth;
    h = canvas.height = container.offsetHeight;
    if (stars.length === 0) {
      for (let i = 0; i < 150; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          speed: 0.2 + Math.random() * 0.5,
          size: Math.random() < 0.3 ? 2 : 1,
          brightness: 0.3 + Math.random() * 0.7,
        });
      }
    }
  }

  let rafId;
  function animate() {
    rafId = requestAnimationFrame(animate);
    ctx.fillStyle = 'rgba(10, 10, 10, 0.3)';
    ctx.fillRect(0, 0, w, h);
    for (const star of stars) {
      star.y += star.speed;
      if (star.y > h) {
        star.y = 0;
        star.x = Math.random() * w;
      }
      ctx.fillStyle = `rgba(255, 255, 255, ${star.brightness})`;
      ctx.fillRect(star.x, star.y, star.size, star.size);
    }
  }

  resize();
  window.addEventListener('resize', resize);
  animate();

  return {
    destroy() {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      canvas.remove();
    }
  };
}

export function showMenu(container, onSelectGame) {
  container.innerHTML = '';

  const wrapper = document.createElement('div');
  wrapper.style.cssText = `
    position: relative;
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    overflow-y: auto;
    overflow-x: hidden;
    -webkit-overflow-scrolling: touch;
  `;
  container.appendChild(wrapper);

  const starfield = createStarfield(wrapper);

  const content = document.createElement('div');
  content.style.cssText = `
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 40px 16px 32px;
    width: 100%;
    max-width: 600px;
  `;
  wrapper.appendChild(content);

  // Title
  const title = document.createElement('h1');
  title.textContent = 'RETRO ARCADE';
  title.style.cssText = `
    font-family: var(--font-pixel);
    font-size: clamp(18px, 5vw, 32px);
    text-align: center;
    margin-bottom: 8px;
    color: #fff;
    text-shadow:
      0 0 10px var(--neon-pink),
      0 0 20px var(--neon-pink),
      0 0 40px var(--neon-blue),
      0 0 80px var(--neon-blue);
    animation: titleGlow 2s ease-in-out infinite alternate;
  `;
  content.appendChild(title);

  // Subtitle
  const subtitle = document.createElement('p');
  subtitle.textContent = 'SELECT YOUR GAME';
  subtitle.style.cssText = `
    font-family: var(--font-pixel);
    font-size: clamp(8px, 2.5vw, 12px);
    color: rgba(255,255,255,0.6);
    margin-bottom: 32px;
    animation: blink 1.2s step-end infinite;
  `;
  content.appendChild(subtitle);

  // Style tag for animations
  const style = document.createElement('style');
  style.textContent = `
    @keyframes titleGlow {
      from { text-shadow: 0 0 10px var(--neon-pink), 0 0 20px var(--neon-pink), 0 0 40px var(--neon-blue), 0 0 80px var(--neon-blue); }
      to { text-shadow: 0 0 5px var(--neon-blue), 0 0 15px var(--neon-blue), 0 0 30px var(--neon-pink), 0 0 60px var(--neon-pink); }
    }
    @keyframes blink { 50% { opacity: 0; } }
    .game-card {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 12px 8px;
      border-radius: 8px;
      background: rgba(255,255,255,0.03);
      border: 2px solid;
      cursor: pointer;
      transition: transform 0.15s, box-shadow 0.15s;
      -webkit-tap-highlight-color: transparent;
      min-height: 120px;
    }
    .game-card:active {
      transform: scale(0.96);
    }
    @media (hover: hover) {
      .game-card:hover {
        transform: scale(1.04);
      }
    }
    .game-card canvas {
      margin-bottom: 8px;
    }
    .game-card-name {
      font-family: var(--font-pixel);
      font-size: 10px;
      text-align: center;
      line-height: 1.4;
      white-space: pre-line;
    }
    .game-card-year {
      font-family: var(--font-pixel);
      font-size: 7px;
      opacity: 0.4;
      margin-top: 4px;
    }
  `;
  content.appendChild(style);

  // Game grid
  const grid = document.createElement('div');
  grid.style.cssText = `
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
    width: 100%;
  `;
  content.appendChild(grid);

  for (const game of GAMES) {
    const card = document.createElement('button');
    card.className = 'game-card';
    card.style.borderColor = game.color;
    card.style.boxShadow = `0 0 8px ${game.color}44, inset 0 0 8px ${game.color}22`;

    const iconCanvas = document.createElement('canvas');
    iconCanvas.width = 48;
    iconCanvas.height = 48;
    drawGameIcon(iconCanvas, game.id);
    card.appendChild(iconCanvas);

    const name = document.createElement('div');
    name.className = 'game-card-name';
    name.style.color = game.color;
    name.textContent = game.name;
    card.appendChild(name);

    const year = document.createElement('div');
    year.className = 'game-card-year';
    year.textContent = game.year;
    card.appendChild(year);

    card.addEventListener('click', () => {
      unlockAudio();
      sfx.menuSelect();
      onSelectGame(game.id);
    });

    // Hover glow enhancement
    card.addEventListener('mouseenter', () => {
      card.style.boxShadow = `0 0 16px ${game.color}88, inset 0 0 12px ${game.color}44`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.boxShadow = `0 0 8px ${game.color}44, inset 0 0 8px ${game.color}22`;
    });

    grid.appendChild(card);
  }

  // Center the 5th card
  if (GAMES.length % 2 === 1) {
    const lastCard = grid.lastElementChild;
    lastCard.style.gridColumn = '1 / -1';
    lastCard.style.maxWidth = 'calc(50% - 6px)';
    lastCard.style.justifySelf = 'center';
  }

  return {
    destroy() {
      starfield.destroy();
      container.innerHTML = '';
    }
  };
}
