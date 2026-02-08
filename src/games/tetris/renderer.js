/**
 * Tetris canvas renderer.
 */
import { COLS, ROWS } from './board.js';
import { COLORS, getShape } from './pieces.js';

const CELL = 24;
const BOARD_X = 8;
const BOARD_Y = 8;
const SIDEBAR_X = BOARD_X + COLS * CELL + 12;

export const CANVAS_W = SIDEBAR_X + 80;
export const CANVAS_H = BOARD_Y + ROWS * CELL + 8;

export function render(ctx, state) {
  const { grid, current, ghostRow, next, score, level, lines, gameOver } = state;

  // Clear
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Board background
  ctx.fillStyle = '#111';
  ctx.fillRect(BOARD_X, BOARD_Y, COLS * CELL, ROWS * CELL);

  // Grid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 0.5;
  for (let r = 0; r <= ROWS; r++) {
    ctx.beginPath();
    ctx.moveTo(BOARD_X, BOARD_Y + r * CELL);
    ctx.lineTo(BOARD_X + COLS * CELL, BOARD_Y + r * CELL);
    ctx.stroke();
  }
  for (let c = 0; c <= COLS; c++) {
    ctx.beginPath();
    ctx.moveTo(BOARD_X + c * CELL, BOARD_Y);
    ctx.lineTo(BOARD_X + c * CELL, BOARD_Y + ROWS * CELL);
    ctx.stroke();
  }

  // Placed blocks
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (grid[r][c]) {
        drawBlock(ctx, BOARD_X + c * CELL, BOARD_Y + r * CELL, grid[r][c]);
      }
    }
  }

  // Ghost piece
  if (current && !gameOver) {
    const shape = getShape(current.type, current.rotation);
    ctx.globalAlpha = 0.2;
    for (const [br, bc] of shape) {
      drawBlock(ctx, BOARD_X + (current.col + bc) * CELL, BOARD_Y + (ghostRow + br) * CELL, COLORS[current.type]);
    }
    ctx.globalAlpha = 1;
  }

  // Current piece
  if (current && !gameOver) {
    const shape = getShape(current.type, current.rotation);
    for (const [br, bc] of shape) {
      const r = current.row + br;
      if (r >= 0) {
        drawBlock(ctx, BOARD_X + (current.col + bc) * CELL, BOARD_Y + r * CELL, COLORS[current.type]);
      }
    }
  }

  // Board border
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 1;
  ctx.strokeRect(BOARD_X - 0.5, BOARD_Y - 0.5, COLS * CELL + 1, ROWS * CELL + 1);

  // Sidebar
  const sx = SIDEBAR_X;
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.font = '7px "Press Start 2P"';

  // Next piece
  ctx.fillText('NEXT', sx, BOARD_Y + 12);
  if (next) {
    const nextShape = getShape(next, 0);
    const color = COLORS[next];
    const previewCell = 14;
    const previewY = BOARD_Y + 20;
    for (const [br, bc] of nextShape) {
      drawBlock(ctx, sx + bc * previewCell, previewY + br * previewCell, color, previewCell);
    }
  }

  // Score
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.fillText('SCORE', sx, BOARD_Y + 100);
  ctx.fillStyle = '#fff';
  ctx.fillText(String(score), sx, BOARD_Y + 116);

  // Level
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.fillText('LEVEL', sx, BOARD_Y + 145);
  ctx.fillStyle = '#fff';
  ctx.fillText(String(level), sx, BOARD_Y + 161);

  // Lines
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.fillText('LINES', sx, BOARD_Y + 190);
  ctx.fillStyle = '#fff';
  ctx.fillText(String(lines), sx, BOARD_Y + 206);

  // Game over overlay
  if (gameOver) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(BOARD_X, BOARD_Y + ROWS * CELL / 2 - 30, COLS * CELL, 60);
    ctx.fillStyle = '#ff4444';
    ctx.font = '10px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', BOARD_X + COLS * CELL / 2, BOARD_Y + ROWS * CELL / 2 - 6);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '7px "Press Start 2P"';
    ctx.fillText('TAP TO RESTART', BOARD_X + COLS * CELL / 2, BOARD_Y + ROWS * CELL / 2 + 14);
    ctx.textAlign = 'left';
  }
}

function drawBlock(ctx, x, y, color, size = CELL) {
  const inset = 1;
  ctx.fillStyle = color;
  ctx.fillRect(x + inset, y + inset, size - inset * 2, size - inset * 2);

  // Highlight
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(x + inset, y + inset, size - inset * 2, 2);
  ctx.fillRect(x + inset, y + inset, 2, size - inset * 2);

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(x + size - inset - 2, y + inset, 2, size - inset * 2);
  ctx.fillRect(x + inset, y + size - inset - 2, size - inset * 2, 2);
}
