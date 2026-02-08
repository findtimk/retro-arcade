/**
 * Adds a CSS-based CRT scanline + vignette overlay.
 */
export function addCrtOverlay() {
  if (document.querySelector('.crt-overlay')) return;
  const overlay = document.createElement('div');
  overlay.className = 'crt-overlay';
  document.body.appendChild(overlay);
}

export function removeCrtOverlay() {
  const overlay = document.querySelector('.crt-overlay');
  if (overlay) overlay.remove();
}
