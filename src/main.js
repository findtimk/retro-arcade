import { showMenu } from './menu.js';
import { addCrtOverlay } from './shared/crt-effect.js';

const app = document.getElementById('app');

const gameModules = {
  'tetris': () => import('./games/tetris/tetris.js'),
  'space-invaders': () => import('./games/space-invaders/space-invaders.js'),
  'frogger': () => import('./games/frogger/frogger.js'),
  'spy-hunter': () => import('./games/spy-hunter/spy-hunter.js'),
  'double-dragon': () => import('./games/double-dragon/double-dragon.js'),
};

let currentMenu = null;
let currentGame = null;
let exitBtn = null;

function showExitButton(onExit) {
  exitBtn = document.createElement('button');
  exitBtn.className = 'exit-btn';
  exitBtn.textContent = '\u2190 EXIT';
  exitBtn.addEventListener('click', onExit);
  document.body.appendChild(exitBtn);
}

function hideExitButton() {
  if (exitBtn) {
    exitBtn.remove();
    exitBtn = null;
  }
}

function displayMenu() {
  hideExitButton();
  if (currentGame) {
    currentGame.destroy();
    currentGame = null;
  }
  currentMenu = showMenu(app, launchGame);
}

async function launchGame(gameId) {
  if (currentMenu) {
    currentMenu.destroy();
    currentMenu = null;
  }

  // Loading indicator
  app.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;font-family:var(--font-pixel);font-size:12px;color:rgba(255,255,255,0.5);">LOADING...</div>';

  try {
    const module = await gameModules[gameId]();
    app.innerHTML = '';
    currentGame = module.init(app);
    showExitButton(displayMenu);
  } catch (err) {
    console.error(`Failed to load ${gameId}:`, err);
    app.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;font-family:var(--font-pixel);font-size:10px;color:#ff4444;gap:16px;">
      <div>LOAD ERROR</div>
      <button onclick="location.reload()" style="font-family:var(--font-pixel);font-size:10px;padding:8px 16px;background:none;border:1px solid #ff4444;color:#ff4444;cursor:pointer;">RETRY</button>
    </div>`;
  }
}

// Initialize
addCrtOverlay();
displayMenu();
