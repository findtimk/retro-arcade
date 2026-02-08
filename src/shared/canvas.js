/**
 * Creates a game canvas that scales to fit the viewport while
 * maintaining the logical resolution's aspect ratio.
 */
export function createGameCanvas(container, { width, height }) {
  const wrap = document.createElement('div');
  wrap.className = 'game-canvas-wrap';

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  wrap.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  let scale = 1;

  function resize() {
    const bounds = wrap.getBoundingClientRect();
    const availW = bounds.width || window.innerWidth;
    const availH = bounds.height || window.innerHeight;

    scale = Math.min(availW / width, availH / height);
    const dpr = window.devicePixelRatio || 1;

    canvas.style.width = `${Math.floor(width * scale)}px`;
    canvas.style.height = `${Math.floor(height * scale)}px`;
    canvas.width = Math.floor(width * scale * dpr);
    canvas.height = Math.floor(height * scale * dpr);

    ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
  }

  const onResize = () => requestAnimationFrame(resize);
  window.addEventListener('resize', onResize);

  // Initial sizing after DOM insertion
  requestAnimationFrame(resize);

  function destroy() {
    window.removeEventListener('resize', onResize);
    wrap.remove();
  }

  return {
    wrap,
    canvas,
    ctx,
    logicalWidth: width,
    logicalHeight: height,
    getScale: () => scale,
    resize,
    destroy,
  };
}

export function clearCanvas(ctx, width, height, color = '#000') {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, width, height);
}
