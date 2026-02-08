/**
 * Game loop with delta-time. Caps dt to prevent spiral of death
 * after returning from a background tab.
 */
export function createGameLoop(updateFn, renderFn) {
  let rafId = null;
  let lastTime = 0;
  let running = false;
  let paused = false;

  function frame(time) {
    if (!running) return;
    rafId = requestAnimationFrame(frame);

    if (lastTime === 0) {
      lastTime = time;
      return;
    }

    let dt = time - lastTime;
    lastTime = time;

    // Clamp to prevent huge jumps
    if (dt > 100) dt = 16.67;

    if (!paused) {
      updateFn(dt);
      renderFn();
    }
  }

  function start() {
    if (running) return;
    running = true;
    paused = false;
    lastTime = 0;
    rafId = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function pause() {
    paused = true;
  }

  function resume() {
    paused = false;
    lastTime = 0;
  }

  return { start, stop, pause, resume, isRunning: () => running };
}
