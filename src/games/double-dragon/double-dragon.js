/**
 * Double Dragon game controller (simplified).
 * Side-scrolling beat-em-up with 2 levels.
 */
import { createGameCanvas } from '../../shared/canvas.js';
import { createControls } from '../../shared/controls.js';
import { createGameLoop } from '../../shared/game-loop.js';
import { sfx } from '../../shared/audio.js';
import { LEVELS, createCamera, CANVAS_W, CANVAS_H } from './level.js';
import { createPlayer } from './player.js';
import { createEnemy, updateEnemy, hitEnemy, getEnemyAttackHitbox } from './enemies.js';
import { render } from './renderer.js';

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
      { name: 'action1', label: 'PUNCH', key: ' ' },
      { name: 'action2', label: 'KICK', key: 'z' },
      { name: 'action3', label: 'JUMP', key: 'x' },
    ],
  });

  let currentLevel, level, camera, player, activeEnemies, encounterIndex;
  let encounterActive, gameOver, victory, moved;

  function startLevel(levelIdx) {
    currentLevel = levelIdx;
    level = LEVELS[levelIdx];
    camera = createCamera();
    player = createPlayer(40, camera.GROUND_Y);
    activeEnemies = [];
    encounterIndex = 0;
    encounterActive = false;
    gameOver = false;
    victory = false;
  }

  function resetGame() {
    startLevel(0);
  }

  resetGame();

  function checkEncounters() {
    if (encounterIndex >= level.encounters.length) return;
    if (encounterActive) return;

    const enc = level.encounters[encounterIndex];
    if (player.getX() >= enc.triggerX) {
      for (const eDef of enc.enemies) {
        activeEnemies.push(createEnemy(eDef.type, eDef.x, camera.GROUND_Y));
      }
      encounterActive = true;
      camera.lock();
    }
  }

  function checkEncounterClear() {
    if (!encounterActive) return;
    const allDead = activeEnemies.every(e => e.state === 'dead' && e.deathTimer <= 0);
    if (allDead) {
      activeEnemies = [];
      encounterActive = false;
      encounterIndex++;
      camera.unlock();

      if (encounterIndex >= level.encounters.length) {
        if (currentLevel + 1 < LEVELS.length) {
          startLevel(currentLevel + 1);
          sfx.levelUp();
        } else {
          victory = true;
          sfx.levelUp();
        }
      }
    }
  }

  function update(dt) {
    if (gameOver || victory) return;
    controls.update();
    moved = false;

    if (controls.isPressed('left')) {
      player.moveLeft(dt);
      moved = true;
    }
    if (controls.isPressed('right')) {
      player.moveRight(dt);
      moved = true;
    }
    if (!moved) player.resetIdle();

    if (controls.wasJustPressed('action1')) {
      if (player.punch()) sfx.punch();
    }
    if (controls.wasJustPressed('action2')) {
      if (player.kick()) sfx.kick();
    }
    if (controls.wasJustPressed('action3') || controls.wasJustPressed('up')) {
      if (player.jump()) sfx.jump();
    }

    player.update(dt, camera.GROUND_Y, level.width);
    camera.follow(player.getX(), level.width);
    checkEncounters();

    for (const enemy of activeEnemies) {
      if (enemy.state === 'dead') {
        enemy.deathTimer -= dt;
        continue;
      }
      updateEnemy(enemy, dt, player.getX(), player.getY(), camera.GROUND_Y);

      // Enemy melee attack hits player
      const atkBox = getEnemyAttackHitbox(enemy);
      if (atkBox && enemy.stateTimer > 150 && enemy.stateTimer < 200) {
        const px = player.getX();
        const py = player.getY() - player.PLAYER_H;
        if (px + player.PLAYER_W > atkBox.x && px < atkBox.x + atkBox.w &&
            py + player.PLAYER_H > atkBox.y && py < atkBox.y + atkBox.h) {
          if (player.takeDamage(atkBox.damage)) {
            sfx.hit();
            if (!player.isAlive()) {
              gameOver = true;
              sfx.gameOver();
            }
          }
        }
      }

      // Knife projectiles vs player
      for (let ki = enemy.knives.length - 1; ki >= 0; ki--) {
        const k = enemy.knives[ki];
        const px = player.getX();
        const py = player.getY() - player.PLAYER_H;
        if (k.x + k.w > px && k.x < px + player.PLAYER_W &&
            k.y + k.h > py && k.y < py + player.PLAYER_H) {
          if (player.takeDamage(k.damage)) {
            sfx.hit();
            if (!player.isAlive()) {
              gameOver = true;
              sfx.gameOver();
            }
          }
          enemy.knives.splice(ki, 1);
        }
      }
    }

    // Player attack hits enemies
    const playerAtk = player.getAttackHitbox();
    if (playerAtk) {
      for (const enemy of activeEnemies) {
        if (enemy.state === 'dead' || enemy.state === 'hurt') continue;
        const ex = enemy.x;
        const ey = enemy.y - enemy.h;
        if (playerAtk.x + playerAtk.w > ex && playerAtk.x < ex + enemy.w &&
            playerAtk.y + playerAtk.h > ey && playerAtk.y < ey + enemy.h) {
          if (hitEnemy(enemy, playerAtk.damage)) {
            sfx.hit();
            if (enemy.hp <= 0) {
              player.addScore(enemy.score);
              sfx.explode();
            }
          }
        }
      }
    }

    checkEncounterClear();
  }

  function renderFrame() {
    render(ctx, {
      level,
      camera,
      player,
      activeEnemies,
      currentLevel,
      encounterActive,
      gameOver,
      victory,
    });
  }

  const loop = createGameLoop(update, renderFrame);

  function onRestart(e) {
    if (!gameOver && !victory) return;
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
