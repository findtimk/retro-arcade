/**
 * Tetris game controller.
 */
import { createGameCanvas, clearCanvas } from '../../shared/canvas.js';
import { createControls } from '../../shared/controls.js';
import { createGameLoop } from '../../shared/game-loop.js';
import { sfx } from '../../shared/audio.js';
import { createBoard, canPlace, placePiece, clearLines, getGhostRow, COLS } from './board.js';
import { PIECE_TYPES, COLORS, getShape, getKicks } from './pieces.js';
import { render, CANVAS_W, CANVAS_H } from './renderer.js';

const GRAVITY_FRAMES = [800,720,630,550,470,380,300,220,130,100,80,80,80,70,70,70,50,50,50,30];
const SOFT_DROP_SPEED = 40;
const LOCK_DELAY = 500;
const DAS_INITIAL = 170;
const DAS_REPEAT = 50;
const LINE_SCORES = [0, 40, 100, 300, 1200];

function randomPiece() {
  return PIECE_TYPES[Math.floor(Math.random() * PIECE_TYPES.length)];
}

export function init(container) {
  const gameContainer = document.createElement('div');
  gameContainer.className = 'game-container';
  container.appendChild(gameContainer);

  const { wrap, ctx, resize, destroy: destroyCanvas } = createGameCanvas(gameContainer, {
    width: CANVAS_W,
    height: CANVAS_H,
  });
  gameContainer.insertBefore(wrap, gameContainer.firstChild);

  const controls = createControls(gameContainer, {
    type: 'lr',
    actions: [
      { name: 'action1', label: 'ROT', key: ' ' },
      { name: 'action2', label: 'DROP', key: 'z' },
      { name: 'down', label: '\u25BC', key: 'ArrowDown' },
    ],
  });

  let grid = createBoard();
  let current = null;
  let nextType = randomPiece();
  let score = 0;
  let level = 0;
  let linesCleared = 0;
  let gameOver = false;
  let gravityTimer = 0;
  let lockTimer = 0;
  let locking = false;

  // DAS (Delayed Auto Shift) state
  let dasDir = null;
  let dasTimer = 0;
  let dasRepeating = false;

  function spawnPiece() {
    const type = nextType;
    nextType = randomPiece();
    const shape = getShape(type, 0);
    const col = Math.floor((COLS - 3) / 2);
    const row = -1;

    if (!canPlace(grid, shape, 0, col)) {
      gameOver = true;
      sfx.gameOver();
      return;
    }

    current = { type, rotation: 0, row, col };
    gravityTimer = 0;
    locking = false;
    lockTimer = 0;
  }

  function tryMove(dr, dc) {
    if (!current || gameOver) return false;
    const shape = getShape(current.type, current.rotation);
    if (canPlace(grid, shape, current.row + dr, current.col + dc)) {
      current.row += dr;
      current.col += dc;
      if (dr === 0) sfx.move();
      return true;
    }
    return false;
  }

  function tryRotate() {
    if (!current || gameOver) return false;
    const newRot = (current.rotation + 1) % 4;
    const kicks = getKicks(current.type, current.rotation);
    const newShape = getShape(current.type, newRot);

    for (const [dx, dy] of kicks) {
      if (canPlace(grid, newShape, current.row - dy, current.col + dx)) {
        current.rotation = newRot;
        current.row -= dy;
        current.col += dx;
        sfx.rotate();
        // Reset lock delay on successful rotation
        if (locking) {
          lockTimer = 0;
        }
        return true;
      }
    }
    return false;
  }

  function hardDrop() {
    if (!current || gameOver) return;
    const shape = getShape(current.type, current.rotation);
    const ghost = getGhostRow(grid, shape, current.row, current.col);
    score += (ghost - current.row) * 2;
    current.row = ghost;
    lockPiece();
    sfx.drop();
  }

  function lockPiece() {
    if (!current) return;
    const shape = getShape(current.type, current.rotation);
    placePiece(grid, shape, current.row, current.col, COLORS[current.type]);
    const cleared = clearLines(grid);
    if (cleared > 0) {
      linesCleared += cleared;
      score += LINE_SCORES[cleared] * (level + 1);
      const newLevel = Math.floor(linesCleared / 10);
      if (newLevel > level) {
        level = newLevel;
        sfx.levelUp();
      } else {
        sfx.lineClear();
      }
    }
    current = null;
    locking = false;
    lockTimer = 0;
    spawnPiece();
  }

  function getGravitySpeed() {
    const idx = Math.min(level, GRAVITY_FRAMES.length - 1);
    return GRAVITY_FRAMES[idx];
  }

  function update(dt) {
    if (gameOver) return;
    controls.update();

    if (!current) {
      spawnPiece();
      return;
    }

    // Handle DAS (Delayed Auto Shift) for left/right
    const leftDown = controls.isPressed('left');
    const rightDown = controls.isPressed('right');
    const moveDir = leftDown ? 'left' : rightDown ? 'right' : null;

    if (moveDir !== dasDir) {
      dasDir = moveDir;
      dasTimer = 0;
      dasRepeating = false;
      if (moveDir) {
        tryMove(0, moveDir === 'left' ? -1 : 1);
        if (locking) lockTimer = 0;
      }
    } else if (moveDir) {
      dasTimer += dt;
      if (!dasRepeating && dasTimer >= DAS_INITIAL) {
        dasRepeating = true;
        dasTimer = 0;
        if (tryMove(0, moveDir === 'left' ? -1 : 1) && locking) lockTimer = 0;
      } else if (dasRepeating && dasTimer >= DAS_REPEAT) {
        dasTimer = 0;
        if (tryMove(0, moveDir === 'left' ? -1 : 1) && locking) lockTimer = 0;
      }
    }

    // Rotation
    if (controls.wasJustPressed('action1') || controls.wasJustPressed('up')) {
      tryRotate();
    }

    // Hard drop
    if (controls.wasJustPressed('action2')) {
      hardDrop();
      return;
    }

    // Gravity / soft drop
    const isSoftDrop = controls.isPressed('down');
    const speed = isSoftDrop ? SOFT_DROP_SPEED : getGravitySpeed();
    gravityTimer += dt;

    if (gravityTimer >= speed) {
      gravityTimer = 0;
      if (tryMove(1, 0)) {
        if (isSoftDrop) score += 1;
        locking = false;
        lockTimer = 0;
      } else {
        // Can't move down — start lock delay
        if (!locking) {
          locking = true;
          lockTimer = 0;
        }
      }
    }

    // Lock delay
    if (locking) {
      lockTimer += dt;
      if (lockTimer >= LOCK_DELAY) {
        lockPiece();
      }
    }
  }

  function renderFrame() {
    const shape = current ? getShape(current.type, current.rotation) : null;
    const ghostRow = current && !gameOver
      ? getGhostRow(grid, shape, current.row, current.col)
      : 0;

    render(ctx, {
      grid,
      current,
      ghostRow,
      next: nextType,
      score,
      level,
      lines: linesCleared,
      gameOver,
    });
  }

  const loop = createGameLoop(update, renderFrame);

  // Restart on tap when game over
  function onRestart(e) {
    if (!gameOver) return;
    e.preventDefault();
    grid = createBoard();
    current = null;
    nextType = randomPiece();
    score = 0;
    level = 0;
    linesCleared = 0;
    gameOver = false;
    gravityTimer = 0;
    lockTimer = 0;
    locking = false;
  }
  wrap.addEventListener('click', onRestart);
  wrap.addEventListener('touchstart', onRestart, { passive: false });

  // Start after a frame to let layout settle
  requestAnimationFrame(() => {
    resize();
    loop.start();
  });

  return {
    destroy() {
      loop.stop();
      controls.destroy();
      destroyCanvas();
      wrap.removeEventListener('click', onRestart);
      wrap.removeEventListener('touchstart', onRestart);
      gameContainer.remove();
    }
  };
}
