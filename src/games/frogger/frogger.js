/**
 * Frogger game controller.
 */
import { createGameCanvas } from '../../shared/canvas.js';
import { createControls } from '../../shared/controls.js';
import { createGameLoop } from '../../shared/game-loop.js';
import { sfx } from '../../shared/audio.js';
import { createLaneObjects, updateLanes, COLS, CELL } from './lanes.js';
import { createFrog } from './frog.js';
import { render, CANVAS_W, CANVAS_H } from './renderer.js';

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
    type: 'dpad',
    actions: [],
  });

  let lanes, frog, gameOver;

  function resetGame() {
    lanes = createLaneObjects(CANVAS_W);
    frog = createFrog(CANVAS_W);
    gameOver = false;
  }

  resetGame();

  function update(dt) {
    if (gameOver) return;
    controls.update();

    // Movement
    if (controls.wasJustPressed('up')) {
      if (frog.move('up')) sfx.move();
    }
    if (controls.wasJustPressed('down')) {
      if (frog.move('down')) sfx.move();
    }
    if (controls.wasJustPressed('left')) {
      if (frog.move('left')) sfx.move();
    }
    if (controls.wasJustPressed('right')) {
      if (frog.move('right')) sfx.move();
    }

    // Update lanes
    updateLanes(lanes, dt, CANVAS_W);

    // Update frog
    const result = frog.update(dt, lanes);
    if (result === 'home') {
      sfx.pickup();
    } else if (result === 'hit' || result === 'water' || result === 'miss' || result === 'offscreen' || result === 'timeout') {
      sfx.die();
    } else if (result === 'gameover') {
      gameOver = true;
      sfx.gameOver();
    }
  }

  function renderFrame() {
    render(ctx, { lanes, frog, gameOver });
  }

  const loop = createGameLoop(update, renderFrame);

  function onRestart(e) {
    if (!gameOver) return;
    e.preventDefault();
    resetGame();
  }
  wrap.addEventListener('click', onRestart);
  wrap.addEventListener('touchstart', onRestart, { passive: false });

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
