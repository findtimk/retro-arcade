/**
 * Unified keyboard + touch input system.
 * Games register button configs and get a unified isPressed/wasJustPressed API.
 */

const DEFAULT_KEYS = {
  left: ['ArrowLeft', 'a', 'A'],
  right: ['ArrowRight', 'd', 'D'],
  up: ['ArrowUp', 'w', 'W'],
  down: ['ArrowDown', 's', 'S'],
  action1: [' '],           // Space
  action2: ['z', 'Z'],
  action3: ['x', 'X'],
  action4: ['c', 'C'],
};

/**
 * @param {HTMLElement} container - parent to attach touch buttons to
 * @param {Object} config
 * @param {string} config.type - 'lr' | 'dpad' | 'lr-updown'
 * @param {Array<{name:string, label:string, key?:string}>} config.actions - action buttons
 */
export function createControls(container, { type = 'lr', actions = [] } = {}) {
  const pressed = {};
  const justPressed = {};
  const justPressedConsumed = {};

  function press(name) {
    if (!pressed[name]) {
      justPressed[name] = true;
      justPressedConsumed[name] = false;
    }
    pressed[name] = true;
  }

  function release(name) {
    pressed[name] = false;
  }

  // Keyboard handling
  function onKeyDown(e) {
    for (const [name, keys] of Object.entries(DEFAULT_KEYS)) {
      if (keys.includes(e.key)) {
        press(name);
        e.preventDefault();
        return;
      }
    }
    // Check custom action keys
    for (const action of actions) {
      if (action.key && (e.key === action.key || e.key === action.key.toUpperCase())) {
        press(action.name);
        e.preventDefault();
        return;
      }
    }
  }

  function onKeyUp(e) {
    for (const [name, keys] of Object.entries(DEFAULT_KEYS)) {
      if (keys.includes(e.key)) {
        release(name);
        return;
      }
    }
    for (const action of actions) {
      if (action.key && (e.key === action.key || e.key === action.key.toUpperCase())) {
        release(action.name);
        return;
      }
    }
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  // Build touch controls
  const touchEl = document.createElement('div');
  touchEl.className = 'touch-controls';

  const leftGroup = document.createElement('div');
  leftGroup.className = 'touch-group touch-group-left';

  const rightGroup = document.createElement('div');
  rightGroup.className = 'touch-group touch-group-right';

  // Map for action names using numbered defaults
  const actionKeyMap = {};
  actions.forEach((a, i) => {
    if (!actionKeyMap[a.name]) {
      actionKeyMap[a.name] = `action${i + 1}`;
    }
  });

  function makeTouchBtn(name, label, extraClass = '') {
    const btn = document.createElement('div');
    btn.className = `touch-btn ${extraClass}`.trim();
    btn.textContent = label;
    btn.setAttribute('data-control', name);

    const activate = (e) => {
      e.preventDefault();
      btn.classList.add('active');
      press(name);
    };
    const deactivate = (e) => {
      e.preventDefault();
      btn.classList.remove('active');
      release(name);
    };

    btn.addEventListener('touchstart', activate, { passive: false });
    btn.addEventListener('touchend', deactivate, { passive: false });
    btn.addEventListener('touchcancel', deactivate, { passive: false });

    // Also handle mouse for desktop testing
    btn.addEventListener('mousedown', activate);
    btn.addEventListener('mouseup', deactivate);
    btn.addEventListener('mouseleave', deactivate);

    return btn;
  }

  if (type === 'dpad') {
    const dpad = document.createElement('div');
    dpad.className = 'dpad';
    dpad.appendChild(Object.assign(makeTouchBtn('up', '\u25B2'), { className: 'touch-btn dpad-up' }));
    dpad.appendChild(Object.assign(makeTouchBtn('down', '\u25BC'), { className: 'touch-btn dpad-down' }));
    dpad.appendChild(Object.assign(makeTouchBtn('left', '\u25C0'), { className: 'touch-btn dpad-left' }));
    dpad.appendChild(Object.assign(makeTouchBtn('right', '\u25B6'), { className: 'touch-btn dpad-right' }));
    leftGroup.appendChild(dpad);
  } else if (type === 'lr') {
    leftGroup.appendChild(makeTouchBtn('left', '\u25C0'));
    leftGroup.appendChild(makeTouchBtn('right', '\u25B6'));
  } else if (type === 'lr-updown') {
    leftGroup.appendChild(makeTouchBtn('left', '\u25C0'));
    leftGroup.appendChild(makeTouchBtn('right', '\u25B6'));
    leftGroup.appendChild(makeTouchBtn('up', '\u25B2'));
    leftGroup.appendChild(makeTouchBtn('down', '\u25BC'));
  }

  for (const action of actions) {
    rightGroup.appendChild(makeTouchBtn(action.name, action.label));
  }

  touchEl.appendChild(leftGroup);
  touchEl.appendChild(rightGroup);
  container.appendChild(touchEl);

  // Prevent stray touches from scrolling
  function preventTouch(e) {
    if (e.target.closest('.touch-controls') || e.target.closest('.game-canvas-wrap')) {
      e.preventDefault();
    }
  }
  container.addEventListener('touchmove', preventTouch, { passive: false });

  function isPressed(name) {
    return !!pressed[name];
  }

  function wasJustPressed(name) {
    if (justPressed[name] && !justPressedConsumed[name]) {
      justPressedConsumed[name] = true;
      return true;
    }
    return false;
  }

  function update() {
    for (const name in justPressed) {
      if (justPressedConsumed[name]) {
        justPressed[name] = false;
      }
    }
  }

  function destroy() {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    container.removeEventListener('touchmove', preventTouch);
    touchEl.remove();
  }

  return { isPressed, wasJustPressed, update, destroy };
}
