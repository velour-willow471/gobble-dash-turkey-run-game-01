// Gobble Dash — the game itself. One job: own the state machine, the loop,
// collisions and scoring, and wire every other module together.
import {
  VIEW_W, VIEW_H, GROUND_Y, PIXELS_PER_METER, STUMBLE_TIME, STUMBLE_SLOW,
  INVULNERABLE_TIME, START_LIVES, START_FARMER_GAP, ESCAPE_DISTANCE_M,
  stageFor, speedFor,
} from './config.js';
import { createInput } from './input.js';
import { createTurkey, turkeyBox, tryJump, tryDash, updateTurkey, drawTurkey } from './turkey.js';
import { createFarmer, updateFarmer, farmerCaught, drawFarmer } from './farmer.js';
import { createField, resetField, updateField, drawObstacles, drawPickups, overlaps, OBSTACLE_TYPES } from './obstacles.js';
import { drawWorld } from './world.js';
import { drawHud, drawTitle, drawEnd, drawPaused, TITLE_BUTTON, RESTART_BUTTON } from './hud.js';
import { setupShot, drawEscapeLeaves, SHOT_NAMES } from './shots.js';
import { ensureAudio, setMuted, isMuted, playGobble, playPickup, playPie, playHit, playCaught, playEscaped, playClick, playSpotted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function loadBest() {
  try {
    const raw = localStorage.getItem('gobble-dash-best');
    if (raw) {
      const b = JSON.parse(raw);
      return { score: Math.floor(b.score || 0), distance: Math.floor(b.distance || 0) };
    }
  } catch { /* storage may be unavailable; best stays in memory */ }
  return { score: 0, distance: 0 };
}
function saveBest(best) {
  try { localStorage.setItem('gobble-dash-best', JSON.stringify(best)); } catch { /* ignore */ }
}

export function createGame() {
  const best = loadBest();
  return {
    state: 'title', // title | playing | caught | escaped
    paused: false,
    frozen: false, // screenshot mode: render only, never advance
    time: 0,
    camX: 0,
    distanceM: 0,
    score: 0,
    lives: START_LIVES,
    maxLives: START_LIVES,
    bestScore: best.score,
    bestDistance: best.distance,
    turkey: createTurkey(),
    farmer: createFarmer(),
    field: createField(1),
    stage: stageFor(0),
    toast: '',
    toastTimer: 0,
    hoverButton: null,
    seed: 1,
    runCount: 0,
  };
}

const game = createGame();
const input = createInput(canvas);

export function startRun(seed = null) {
  game.runCount += 1;
  game.seed = seed ?? (1000 + game.runCount * 7919);
  game.state = 'playing';
  game.paused = false;
  game.time = 0;
  game.camX = 0;
  game.distanceM = 0;
  game.score = 0;
  game.lives = START_LIVES;
  game.turkey = createTurkey();
  game.farmer = createFarmer();
  game.farmer.gap = START_FARMER_GAP;
  resetField(game.field, game.seed);
  game.stage = stageFor(0);
  game.toast = 'RUN! The farmer is coming!';
  game.toastTimer = 2.2;
  game.hoverButton = null;
  input.clearTransient();
  ensureAudio();
  playGobble();
}

function endRun(escaped) {
  game.state = escaped ? 'escaped' : 'caught';
  if (escaped) playEscaped();
  else playCaught();
  if (game.score > game.bestScore) game.bestScore = Math.floor(game.score);
  if (game.distanceM > game.bestDistance) game.bestDistance = Math.floor(game.distanceM);
  saveBest({ score: game.bestScore, distance: game.bestDistance });
}

function hitObstacle() {
  const t = game.turkey;
  if (t.invulnerable > 0) return;
  game.lives -= 1;
  t.invulnerable = INVULNERABLE_TIME;
  t.stumbleTimer = STUMBLE_TIME;
  game.farmer.gap = Math.max(0, game.farmer.gap - 95);
  game.farmer.spottedFlash = 0.8;
  playHit();
  game.toast = game.lives > 0 ? 'OUCH! The farmer is closing in!' : '';
  game.toastTimer = 1.4;
  if (game.lives <= 0) endRun(false);
}

function collectPickup(p) {
  p.taken = true;
  if (p.kind === 'corn') {
    game.score += 10;
    game.farmer.gap = Math.min(430, game.farmer.gap + 22);
    playPickup();
  } else if (p.kind === 'pie') {
    game.score += 50;
    game.farmer.gap = Math.min(430, game.farmer.gap + 45);
    game.toast = 'PUMPKIN PIE! +50';
    game.toastTimer = 1.2;
    playPie();
  } else if (p.kind === 'feather') {
    game.score += 25;
    game.farmer.gap = Math.min(430, game.farmer.gap + 60);
    game.turkey.dashCooldown = 0;
    game.toast = 'FEATHER! Dash ready, farmer pushed back!';
    game.toastTimer = 1.2;
    playPickup();
  }
}

function updatePlaying(dt) {
  const t = game.turkey;
  const f = game.farmer;

  if (input.jumpPressed()) tryJump(t);
  if (input.dashPressed()) {
    if (tryDash(t)) game.farmer.gap = Math.min(430, game.farmer.gap + 55);
  }

  let speed = speedFor(game.distanceM);
  if (t.stumbleTimer > 0) speed *= STUMBLE_SLOW;
  const dashBonus = updateTurkey(t, dt, speed, input.slideHeld());
  speed += dashBonus;

  game.camX += speed * dt;
  game.distanceM = game.camX / PIXELS_PER_METER;
  game.score += speed * dt * 0.06; // distance points trickle in

  const stage = stageFor(game.distanceM);
  if (stage.name !== game.stage.name) {
    game.stage = stage;
    game.toast = stage.name === 'KITCHEN'
      ? 'THE KITCHEN! Mind the oven — and the knives!'
      : stage.name === 'FOREST EDGE'
        ? 'Almost there — the forest is ahead!'
        : stage.name + '!';
    game.toastTimer = 2.2;
  }

  updateField(game.field, dt, speed, game.distanceM, game.stage.name);
  updateFarmer(f, dt, speed, t.stumbleTimer > 0);

  // Score for clearing obstacles.
  for (const o of game.field.obstacles) {
    if (!o.passed && o.x + o.w < t.x) {
      o.passed = true;
      game.score += OBSTACLE_TYPES[o.kind].score;
    }
  }

  // Collisions.
  const tb = turkeyBox(t);
  for (const o of game.field.obstacles) {
    if (overlaps(tb, o)) { hitObstacle(); break; }
  }
  if (game.state === 'playing') {
    for (const k of game.field.knifeDrops) {
      const kb = { x: k.x, y: k.y, w: 24, h: 120 };
      if (overlaps(tb, kb)) { hitObstacle(); break; }
    }
  }
  if (game.state === 'playing') {
    for (const p of game.field.pickups) {
      if (!p.taken && overlaps(tb, { x: p.x - 14, y: p.y - 16, w: 28, h: 32 })) collectPickup(p);
    }
  }

  // The farmer catches the turkey.
  if (game.state === 'playing' && farmerCaught(f)) {
    f.grabbing = true;
    endRun(false);
    return;
  }
  // Escape!
  if (game.state === 'playing' && game.distanceM >= ESCAPE_DISTANCE_M) {
    endRun(true);
    return;
  }

  if (game.toastTimer > 0) game.toastTimer -= dt;
  if (f.gap <= 120 && f.spottedFlash <= 0 && Math.random() < dt * 0.4) {
    f.spottedFlash = 0.7;
    playSpotted();
  }
}

function pointInButton(p, b) {
  return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
}

function updateTitle() {
  for (const c of input.drainClicks()) {
    if (pointInButton(c, TITLE_BUTTON)) { playClick(); startRun(); return; }
    ensureAudio();
    playClick();
    startRun();
    return;
  }
  if (input.anyConfirm()) { playClick(); startRun(); }
}

function updateEnd() {
  for (const c of input.drainClicks()) {
    if (pointInButton(c, RESTART_BUTTON)) { playClick(); startRun(); return; }
  }
  if (input.wasPressed('KeyR') || input.wasPressed('Enter') || input.wasPressed('Space')) {
    playClick();
    startRun();
  }
}

function update(dt) {
  game.time += dt;
  if (input.wasPressed('KeyM')) setMuted(!isMuted());
  if (input.wasPressed('KeyP') && game.state === 'playing') {
    game.paused = !game.paused;
    input.clearTransient();
    return;
  }
  if (game.paused) return;
  if (game.state === 'title') updateTitle();
  else if (game.state === 'playing') updatePlaying(dt);
  else updateEnd();
}

function render() {
  const stage = game.state === 'escaped' ? stageFor(1500) : stageFor(game.distanceM);
  drawWorld(ctx, stage, game.camX, game.time);
  if (game.state !== 'title') {
    drawObstacles(ctx, game.field, game.time);
    drawPickups(ctx, game.field, game.time);
    drawFarmer(ctx, game.farmer, game.time);
    drawTurkey(ctx, game.turkey, game.time);
  }
  if (game.state === 'playing' || game.paused) drawHud(ctx, game, game.time);
  if (game.state === 'title') drawTitle(ctx, game, game.time);
  else if (game.state === 'caught' || game.state === 'escaped') {
    if (game.state === 'escaped') drawEscapeLeaves(ctx, game.time);
    drawEnd(ctx, game, game.time);
  }
  if (game.paused) drawPaused(ctx);
  // Mute indicator.
  if (isMuted()) {
    ctx.fillStyle = 'rgba(20,16,10,0.6)';
    ctx.fillRect(VIEW_W - 92, VIEW_H - 34, 84, 26);
    ctx.fillStyle = '#fff6e0';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MUTED (M)', VIEW_W - 50, VIEW_H - 16);
    ctx.textAlign = 'left';
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!game.frozen) update(dt);
  else game.time += dt; // keep the scene alive, never advance it
  render();
  requestAnimationFrame(frame);
}

// Screenshot mode: ?shot=title|play|caught|escaped&seed=N renders one frozen scene.
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
if (shotName && SHOT_NAMES.includes(shotName)) {
  const seed = Number(params.get('seed') || '1');
  setupShot(game, shotName, seed, startRun);
  game.frozen = true;
}

// Test and screenshot hooks (also used by the maker's own test script).
window.__gobble = {
  game,
  startRun,
  setupShot: (name, seed) => setupShot(game, name, seed, startRun),
  state: () => ({ state: game.state, score: Math.floor(game.score), distanceM: Math.floor(game.distanceM), lives: game.lives, farmerGap: Math.round(game.farmer.gap) }),
};

requestAnimationFrame(frame);
