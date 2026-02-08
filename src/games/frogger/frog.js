/**
 * Frog player logic for Frogger.
 */
import { CELL, COLS, LANE_DEFS } from './lanes.js';

const MOVE_COOLDOWN = 150;
const TIME_LIMIT = 30000;

export function createFrog(canvasW) {
  const startRow = LANE_DEFS.length - 1;
  const startCol = Math.floor(COLS / 2);

  let row = startRow;
  let col = startCol;
  let x = col * CELL;
  let y = row * CELL;
  let cooldown = 0;
  let lives = 3;
  let timer = TIME_LIMIT;
  let dead = false;
  let deadTimer = 0;
  let direction = 'up'; // facing direction

  // Home slots
  const homeSlots = [1, 3, 5, 7, 9].map(c => ({ col: c, filled: false }));
  let score = 0;
  let level = 1;

  function reset() {
    row = startRow;
    col = startCol;
    x = col * CELL;
    y = row * CELL;
    timer = TIME_LIMIT;
    dead = false;
    deadTimer = 0;
    direction = 'up';
  }

  function die() {
    if (dead) return;
    dead = true;
    deadTimer = 0;
    lives--;
  }

  function move(dir) {
    if (dead || cooldown > 0) return false;

    let newRow = row;
    let newCol = col;

    switch (dir) {
      case 'up': newRow--; direction = 'up'; break;
      case 'down': newRow++; direction = 'down'; break;
      case 'left': newCol--; direction = 'left'; break;
      case 'right': newCol++; direction = 'right'; break;
    }

    if (newCol < 0 || newCol >= COLS || newRow < 0 || newRow >= LANE_DEFS.length) {
      return false;
    }

    row = newRow;
    col = newCol;
    x = col * CELL;
    y = row * CELL;
    cooldown = MOVE_COOLDOWN;
    return true;
  }

  function update(dt, lanes) {
    cooldown = Math.max(0, cooldown - dt);

    if (dead) {
      deadTimer += dt;
      if (deadTimer >= 1000) {
        if (lives <= 0) return 'gameover';
        reset();
      }
      return null;
    }

    timer -= dt;
    if (timer <= 0) {
      die();
      return 'timeout';
    }

    const lane = lanes[row];

    // Check home row
    if (lane.type === 'home') {
      const slot = homeSlots.find(s => s.col === col && !s.filled);
      if (slot) {
        slot.filled = true;
        score += 50 + Math.floor((TIME_LIMIT - (TIME_LIMIT - timer)) / 500) * 10;
        // Check if all slots filled
        if (homeSlots.every(s => s.filled)) {
          score += 1000;
          level++;
          for (const s of homeSlots) s.filled = false;
        }
        reset();
        return 'home';
      } else {
        // Landed on non-slot or filled slot
        die();
        return 'miss';
      }
    }

    // River: must be on a log or turtle
    if (lane.type === 'river') {
      let onPlatform = false;
      for (const item of lane.items) {
        if (item.submerged) continue;
        if (x + CELL > item.x && x < item.x + item.w) {
          onPlatform = true;
          // Move with the platform
          x += lane.dir * lane.speed * (dt / 1000);
          col = Math.round(x / CELL);
          break;
        }
      }
      if (!onPlatform) {
        die();
        return 'water';
      }
      // Check if drifted off screen
      if (x < -CELL || x > COLS * CELL) {
        die();
        return 'offscreen';
      }
    }

    // Road: check collision with vehicles
    if (lane.type === 'road') {
      for (const item of lane.items) {
        if (x + CELL - 4 > item.x && x + 4 < item.x + item.w) {
          die();
          return 'hit';
        }
      }
    }

    return null;
  }

  return {
    move,
    update,
    die,
    getX: () => x,
    getY: () => y,
    getRow: () => row,
    getCol: () => col,
    getDirection: () => direction,
    getLives: () => lives,
    getTimer: () => timer,
    getTimerMax: () => TIME_LIMIT,
    getScore: () => score,
    getLevel: () => level,
    getHomeSlots: () => homeSlots,
    isDead: () => dead,
    isGameOver: () => dead && lives <= 0,
  };
}
