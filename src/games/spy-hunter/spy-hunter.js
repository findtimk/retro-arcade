/**
 * Spy Hunter game controller.
 */
import { createGameCanvas } from '../../shared/canvas.js';
import { createControls } from '../../shared/controls.js';
import { createGameLoop } from '../../shared/game-loop.js';
import { sfx } from '../../shared/audio.js';
import { createRoad, CANVAS_W, CANVAS_H } from './road.js';
import { createPlayerCar } from './player-car.js';
import { createEnemyManager } from './enemies.js';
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
      { name: 'action1', label: 'FIRE', key: ' ' },
      { name: 'action2', label: 'WPN', key: 'z' },
    ],
  });

  let road, player, enemyMgr, gameOver, scoreTimer;

  function resetGame() {
    road = createRoad();
    player = createPlayerCar(CANVAS_W, CANVAS_H);
    enemyMgr = createEnemyManager();
    gameOver = false;
    scoreTimer = 0;
  }

  resetGame();

  function update(dt) {
    if (gameOver) return;
    controls.update();

    const roadSpeed = road.getSpeed();

    // Steering
    if (controls.isPressed('left')) {
      player.steer(dt, -1, road.getRoadLeft(), road.getRoadRight());
    }
    if (controls.isPressed('right')) {
      player.steer(dt, 1, road.getRoadLeft(), road.getRoadRight());
    }

    // Fire
    if (controls.wasJustPressed('action1') || controls.isPressed('action1')) {
      if (player.fire()) sfx.shoot();
    }

    // Switch weapon
    if (controls.wasJustPressed('action2')) {
      player.switchWeapon();
      sfx.move();
    }

    // Update systems
    road.update(dt);
    player.update(dt, roadSpeed);
    const van = enemyMgr.update(dt, roadSpeed, road.getRoadCenter(), road.ROAD_W, player.getX());

    // Score over time
    scoreTimer += dt;
    if (scoreTimer >= 500) {
      scoreTimer -= 500;
      player.addScore(10);
    }

    // Gradually increase road speed
    road.setSpeed(Math.min(400, 200 + player.getScore() * 0.05));

    // Collision: player bullets vs enemies
    const bullets = player.getBullets();
    for (let bi = bullets.length - 1; bi >= 0; bi--) {
      const b = bullets[bi];
      for (let ei = 0; ei < enemyMgr.enemies.length; ei++) {
        const e = enemyMgr.enemies[ei];
        if (e.spinOut > 0) continue;
        if (b.x + b.w > e.x && b.x < e.x + enemyMgr.ENEMY_W &&
            b.y < e.y + enemyMgr.ENEMY_H && b.y + b.h > e.y) {
          player.removeBullet(bi);
          enemyMgr.hitEnemy(ei);
          player.addScore(100);
          sfx.explode();
          break;
        }
      }
    }

    // Collision: enemies vs oil slicks
    for (const oil of player.getOilSlicks()) {
      for (let ei = 0; ei < enemyMgr.enemies.length; ei++) {
        const e = enemyMgr.enemies[ei];
        if (e.spinOut > 0) continue;
        if (e.x + enemyMgr.ENEMY_W > oil.x && e.x < oil.x + oil.w &&
            e.y + enemyMgr.ENEMY_H > oil.y && e.y < oil.y + oil.h) {
          enemyMgr.spinOutEnemy(ei);
          player.addScore(75);
          sfx.hit();
        }
      }
    }

    // Collision: player vs enemies
    const px = player.getX();
    const py = player.getY();
    for (const e of enemyMgr.enemies) {
      if (e.spinOut > 0) continue;
      if (px + player.CAR_W > e.x + 2 && px < e.x + enemyMgr.ENEMY_W - 2 &&
          py + player.CAR_H > e.y + 2 && py < e.y + enemyMgr.ENEMY_H - 2) {
        if (player.hit()) {
          sfx.die();
          if (player.getLives() <= 0) {
            gameOver = true;
            sfx.gameOver();
          }
        }
        break;
      }
    }

    // Collision: player vs weapon van
    if (van && van.active) {
      if (px + player.CAR_W > van.x && px < van.x + van.w &&
          py < van.y + van.h && py + player.CAR_H > van.y) {
        const collected = enemyMgr.collectVan();
        if (collected) {
          player.pickupWeapon(collected.weapon);
          sfx.pickup();
        }
      }
    }
  }

  function renderFrame() {
    render(ctx, {
      road,
      player,
      enemyMgr,
      canvasW: CANVAS_W,
      canvasH: CANVAS_H,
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
