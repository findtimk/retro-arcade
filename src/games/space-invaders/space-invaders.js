/**
 * Space Invaders game controller.
 */
import { createGameCanvas } from '../../shared/canvas.js';
import { createControls } from '../../shared/controls.js';
import { createGameLoop } from '../../shared/game-loop.js';
import { sfx } from '../../shared/audio.js';
import { createAlienGrid } from './aliens.js';
import { createPlayer } from './player.js';
import { createShield } from './shields.js';
import { render, CANVAS_W, CANVAS_H } from './renderer.js';

const ALIEN_BULLET_SPEED = 120;
const MYSTERY_SPEED = 60;
const MYSTERY_INTERVAL_MIN = 8000;
const MYSTERY_INTERVAL_MAX = 20000;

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
      { name: 'action1', label: 'FIRE', key: ' ' },
    ],
  });

  let alienGrid, player, shields, alienBullets, mystery, mysteryTimer;
  let score, wave, gameOver;

  function initShields() {
    const shieldY = CANVAS_H - 70;
    const spacing = CANVAS_W / 5;
    return [
      createShield(spacing * 1 - 16, shieldY),
      createShield(spacing * 2 - 16, shieldY),
      createShield(spacing * 3 - 16, shieldY),
      createShield(spacing * 4 - 16, shieldY),
    ];
  }

  function startWave() {
    alienGrid = createAlienGrid(20, 36);
    shields = initShields();
    alienBullets = [];
    mystery = { active: false, x: 0, y: 8, dir: 1 };
    mysteryTimer = MYSTERY_INTERVAL_MIN + Math.random() * (MYSTERY_INTERVAL_MAX - MYSTERY_INTERVAL_MIN);
  }

  function resetGame() {
    score = 0;
    wave = 1;
    gameOver = false;
    player = createPlayer(CANVAS_W, CANVAS_H);
    startWave();
  }

  resetGame();

  function update(dt) {
    if (gameOver) return;
    controls.update();

    player.update(dt);

    // Player movement
    if (controls.isPressed('left')) player.move(dt, -1);
    if (controls.isPressed('right')) player.move(dt, 1);

    // Shoot
    if (controls.wasJustPressed('action1') || controls.wasJustPressed('up')) {
      if (player.shoot()) sfx.shoot();
    }

    // Alien grid update
    const newBullet = alienGrid.update(dt, CANVAS_W);
    if (newBullet) alienBullets.push(newBullet);

    // Mystery ship
    if (!mystery.active) {
      mysteryTimer -= dt;
      if (mysteryTimer <= 0) {
        mystery.active = true;
        mystery.dir = Math.random() < 0.5 ? 1 : -1;
        mystery.x = mystery.dir === 1 ? -20 : CANVAS_W;
      }
    } else {
      mystery.x += mystery.dir * MYSTERY_SPEED * (dt / 1000);
      if (mystery.x > CANVAS_W + 20 || mystery.x < -40) {
        mystery.active = false;
        mysteryTimer = MYSTERY_INTERVAL_MIN + Math.random() * (MYSTERY_INTERVAL_MAX - MYSTERY_INTERVAL_MIN);
      }
    }

    // Player bullet collision
    const pb = player.getBullet();
    if (pb) {
      // vs aliens
      for (const alien of alienGrid.aliens) {
        if (!alien.alive) continue;
        if (pb.x + pb.w > alien.x && pb.x < alien.x + alienGrid.ALIEN_W &&
            pb.y < alien.y + alienGrid.ALIEN_H && pb.y + pb.h > alien.y) {
          alien.alive = false;
          player.removeBullet();
          sfx.explode();
          // Score: 30 for top, 20 for mid, 10 for bottom
          score += alien.type === 0 ? 30 : alien.type === 1 ? 20 : 10;
          break;
        }
      }

      // vs mystery
      if (pb && mystery.active) {
        if (pb.x + pb.w > mystery.x && pb.x < mystery.x + 20 &&
            pb.y < mystery.y + 13 && pb.y + pb.h > mystery.y) {
          mystery.active = false;
          mysteryTimer = MYSTERY_INTERVAL_MIN + Math.random() * (MYSTERY_INTERVAL_MAX - MYSTERY_INTERVAL_MIN);
          player.removeBullet();
          sfx.explode();
          const bonuses = [50, 100, 150, 300];
          score += bonuses[Math.floor(Math.random() * bonuses.length)];
        }
      }

      // vs shields
      if (pb) {
        for (const shield of shields) {
          if (shield.checkBullet(pb.x, pb.y, pb.w, pb.h, 2)) {
            player.removeBullet();
            break;
          }
        }
      }
    }

    // Alien bullets update
    for (let i = alienBullets.length - 1; i >= 0; i--) {
      const b = alienBullets[i];
      b.y += ALIEN_BULLET_SPEED * (dt / 1000);

      // vs player
      if (!player.isDead() && !player.isInvincible()) {
        const px = player.getX();
        const py = player.getY();
        if (b.x + 2 > px && b.x < px + player.SHIP_W &&
            b.y + 6 > py && b.y < py + player.SHIP_H) {
          player.hit();
          sfx.die();
          alienBullets.splice(i, 1);
          if (player.getLives() <= 0) {
            gameOver = true;
            sfx.gameOver();
          }
          continue;
        }
      }

      // vs shields
      let hitShield = false;
      for (const shield of shields) {
        if (shield.checkBullet(b.x, b.y, 2, 6, 2)) {
          hitShield = true;
          break;
        }
      }
      if (hitShield) {
        alienBullets.splice(i, 1);
        continue;
      }

      // Off screen
      if (b.y > CANVAS_H) {
        alienBullets.splice(i, 1);
      }
    }

    // Check aliens overlapping shields
    for (const alien of alienGrid.aliens) {
      if (!alien.alive) continue;
      for (const shield of shields) {
        shield.checkAlienOverlap(alien.x, alien.y, alienGrid.ALIEN_W, alienGrid.ALIEN_H);
      }
    }

    // Check if aliens reached the player
    if (alienGrid.getLowestY() >= player.getY() - 4) {
      gameOver = true;
      sfx.gameOver();
    }

    // Check wave clear
    if (alienGrid.getAliveCount() === 0) {
      wave++;
      startWave();
      sfx.levelUp();
    }
  }

  function renderFrame() {
    render(ctx, {
      alienGrid,
      player,
      shields,
      alienBullets,
      mystery,
      score,
      wave,
      gameOver,
    });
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
