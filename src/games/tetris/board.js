/**
 * Tetris board: 10-wide x 20-tall grid.
 */

export const COLS = 10;
export const ROWS = 20;

export function createBoard() {
  const grid = [];
  for (let r = 0; r < ROWS; r++) {
    grid.push(new Array(COLS).fill(null));
  }
  return grid;
}

export function canPlace(grid, shape, row, col) {
  for (const [br, bc] of shape) {
    const r = row + br;
    const c = col + bc;
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return false;
    if (grid[r][c] !== null) return false;
  }
  return true;
}

export function placePiece(grid, shape, row, col, color) {
  for (const [br, bc] of shape) {
    grid[row + br][col + bc] = color;
  }
}

export function clearLines(grid) {
  let cleared = 0;
  for (let r = ROWS - 1; r >= 0; r--) {
    if (grid[r].every(cell => cell !== null)) {
      grid.splice(r, 1);
      grid.unshift(new Array(COLS).fill(null));
      cleared++;
      r++; // re-check this row since rows shifted down
    }
  }
  return cleared;
}

export function getGhostRow(grid, shape, row, col) {
  let ghostRow = row;
  while (canPlace(grid, shape, ghostRow + 1, col)) {
    ghostRow++;
  }
  return ghostRow;
}
