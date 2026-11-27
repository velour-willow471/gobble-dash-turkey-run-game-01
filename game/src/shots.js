// Gobble Dash — deterministic screenshot scenes. One job: put the game into
// a chosen, readable state (title, mid-run, caught, escaped) so screenshots
// are real renders of the game, not staged mockups.
import { GROUND_Y, VIEW_W, stageFor } from './config.js';
import { createTurkey, drawTurkey } from './turkey.js';
import { OBSTACLE_TYPES } from './obstacles.js';

export const SHOT_NAMES = ['title', 'play', 'caught', 'escaped'];

function placeObstacle(field, kind, x) {
  const def = OBSTACLE_TYPES[kind];
  field.obstacles.push({ kind, x, y: GROUND_Y - def.h, w: def.w, h: def.h, passed: false, wobble: 0.4 });
}

export function setupShot(game, name, seed = 1, resetRun = null) {
  const g = game;
  if (name === 'title') {
    g.state = 'title';
    g.score = 0;
    g.distanceM = 0;
    return true;
  }
  if (name === 'play') {
    // Mid-run in the barnyard: farmer close behind, oven and knife ahead,
    // a corn trail in the air, HUD full.
    if (resetRun) resetRun(seed);
    g.state = 'playing';
    g.distanceM = 620;
    g.score = 1840;
    g.lives = 2;
    g.stage = stageFor(620); // BARNYARD, so the HUD names the right stage
    g.toast = '';
    g.toastTimer = 0;
    g.farmer.gap = 96;
    g.farmer.spottedFlash = 0.6;
    g.turkey.y = GROUND_Y - 118; // visibly mid-jump above the ground
    g.turkey.vy = -320;
    g.turkey.onGround = false;
    g.turkey.jumpsUsed = 1;
    g.field.obstacles = [];
    g.field.pickups = [];
    g.field.knifeDrops = [];
    placeObstacle(g.field, 'oven', 640);
    placeObstacle(g.field, 'knife', 820);
    placeObstacle(g.field, 'fence', 940);
    for (let i = 0; i < 4; i++) {
      g.field.pickups.push({ kind: 'corn', x: 420 + i * 34, y: GROUND_Y - 150, taken: false });
    }
    g.field.pickups.push({ kind: 'pie', x: 560, y: GROUND_Y - 190, taken: false });
    return true;
  }
  if (name === 'caught') {
    if (resetRun) resetRun(seed);
    g.state = 'caught';
    g.distanceM = 743;
    g.score = 2210;
    g.lives = 0;
    g.farmer.gap = 20;
    g.farmer.grabbing = true;
    g.turkey.y = GROUND_Y - 46;
    g.field.obstacles = [];
    g.field.pickups = [];
    g.field.knifeDrops = [];
    placeObstacle(g.field, 'knife', 700);
    return true;
  }
  if (name === 'escaped') {
    if (resetRun) resetRun(seed);
    g.state = 'escaped';
    g.distanceM = 1500;
    g.score = 4860;
    g.lives = 2;
    g.farmer.gap = 420;
    g.field.obstacles = [];
    g.field.pickups = [];
    g.field.knifeDrops = [];
    for (let i = 0; i < 5; i++) {
      g.field.pickups.push({ kind: 'corn', x: 300 + i * 40, y: GROUND_Y - 120, taken: false });
    }
    return true;
  }
  return false;
}

// The escaped screen also gets falling autumn leaves as confetti.
export function drawEscapeLeaves(ctx, time, seed = 5) {
  const colors = ['#e8a33d', '#c96a1e', '#d23b2e', '#f2c14e'];
  for (let i = 0; i < 36; i++) {
    const x = ((i * 137 + seed * 31) % VIEW_W + Math.sin(time * 1.4 + i) * 22 + VIEW_W) % VIEW_W;
    const y = ((i * 89 + time * 46) % 560) - 10;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * 2 + i);
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// Re-exported for the dossier outline: the title screen draws the turkey.
export { drawTurkey };
export { createTurkey };
