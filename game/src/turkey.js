// Gobble Dash — the turkey. One job: the player's body, physics and drawing.
// The turkey runs in place on screen while the world scrolls past it.
import { GRAVITY, GROUND_Y, JUMP_VELOCITY, DOUBLE_JUMP_VELOCITY, SLIDE_TIME, DASH_TIME, DASH_COOLDOWN, DASH_SPEED_BONUS } from './config.js';
import { playJump, playDoubleJump, playDash } from './audio.js';

export const TURKEY_X = 210;
const BODY_W = 64;
const BODY_H = 46;

export function createTurkey() {
  return {
    x: TURKEY_X,
    y: GROUND_Y - BODY_H,
    vy: 0,
    w: BODY_W,
    h: BODY_H,
    onGround: true,
    jumpsUsed: 0,
    sliding: false,
    slideTimer: 0,
    dashTimer: 0,
    dashCooldown: 0,
    dashing: false,
    invulnerable: 0,
    stumbleTimer: 0,
    runPhase: 0,
    squash: 0,
  };
}

export function turkeyBox(t) {
  // Forgiving hitbox: a little smaller than the drawing.
  if (t.sliding) return { x: t.x - 6, y: t.y + 16, w: t.w + 14, h: t.h - 18 };
  return { x: t.x + 4, y: t.y + 4, w: t.w - 10, h: t.h - 6 };
}

export function tryJump(t) {
  if (t.sliding) return false;
  if (t.onGround) {
    t.vy = JUMP_VELOCITY;
    t.onGround = false;
    t.jumpsUsed = 1;
    t.squash = -0.18;
    playJump();
    return true;
  }
  if (t.jumpsUsed < 2) {
    t.vy = DOUBLE_JUMP_VELOCITY;
    t.jumpsUsed = 2;
    playDoubleJump();
    return true;
  }
  return false;
}

export function tryDash(t) {
  if (t.dashCooldown > 0 || t.dashing) return false;
  t.dashing = true;
  t.dashTimer = DASH_TIME;
  t.dashCooldown = DASH_COOLDOWN;
  playDash();
  return true;
}

export function updateTurkey(t, dt, speed, slideHeld) {
  t.runPhase += dt * (speed / 26);
  if (t.invulnerable > 0) t.invulnerable -= dt;
  if (t.stumbleTimer > 0) t.stumbleTimer -= dt;
  if (t.dashCooldown > 0) t.dashCooldown -= dt;
  if (t.squash !== 0) t.squash += (0 - t.squash) * Math.min(1, dt * 10);

  if (t.dashing) {
    t.dashTimer -= dt;
    if (t.dashTimer <= 0) t.dashing = false;
  }

  // Sliding only works on the ground.
  if (slideHeld && t.onGround && !t.dashing) {
    t.sliding = true;
    t.slideTimer = SLIDE_TIME;
  }
  if (t.sliding) {
    t.slideTimer -= dt;
    if (t.slideTimer <= 0 || !t.onGround) t.sliding = false;
  }

  t.vy += GRAVITY * dt;
  t.y += t.vy * dt;
  const floor = GROUND_Y - (t.sliding ? t.h - 14 : t.h);
  if (t.y >= floor) {
    if (!t.onGround && t.vy > 500) t.squash = 0.22; // landing squash
    t.y = floor;
    t.vy = 0;
    t.onGround = true;
    t.jumpsUsed = 0;
  } else {
    t.onGround = false;
  }
  return t.dashing ? DASH_SPEED_BONUS : 0;
}

export function drawTurkey(ctx, t, time) {
  const bob = t.onGround ? Math.sin(t.runPhase) * 2 : 0;
  const blink = (t.invulnerable > 0 && Math.floor(time * 14) % 2 === 0);
  if (blink) ctx.globalAlpha = 0.35;
  ctx.save();
  ctx.translate(t.x + t.w / 2, t.y + t.h + bob);
  ctx.scale(1 + t.squash, 1 - t.squash);

  // Tail feathers: a fan of autumn leaves behind the body.
  const featherColors = ['#c96a1e', '#e8a33d', '#8a5a2b', '#d97b2f', '#b85c1a'];
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(-26, -22);
    ctx.rotate(i * 0.38 - 0.5);
    ctx.fillStyle = featherColors[i + 2];
    ctx.beginPath();
    ctx.ellipse(0, -26, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.ellipse(0, -34, 4, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Legs: two scrambling drumsticks.
  const legSwing = t.onGround ? Math.sin(t.runPhase) * 9 : 6;
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -8); ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(8, -8); ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();

  // Body: a plump brown oval.
  const bodyGrad = ctx.createLinearGradient(0, -44, 0, -4);
  bodyGrad.addColorStop(0, '#a9713f');
  bodyGrad.addColorStop(1, '#7a4a22');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, -24, 30, 21, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing, flapping while running.
  const flap = t.onGround ? Math.sin(t.runPhase) * 0.35 : -0.5;
  ctx.save();
  ctx.translate(-4, -24);
  ctx.rotate(flap);
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(0, 0, 17, 9, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (t.sliding) {
    // Low slide pose: body tilts forward, head down.
    ctx.rotate(0.35);
  }

  // Neck and head, up front and alert.
  ctx.fillStyle = '#a9713f';
  ctx.beginPath();
  ctx.ellipse(24, -40, 7, 14, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.arc(28, -54, 12, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#e8912d';
  ctx.beginPath();
  ctx.moveTo(36, -56); ctx.lineTo(50, -51); ctx.lineTo(36, -48);
  ctx.closePath(); ctx.fill();
  // Wattle: the red giveaway.
  ctx.fillStyle = '#d23b2e';
  ctx.beginPath();
  ctx.ellipse(36, -44, 4, 7, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Eye: wide, worried, watching the farmer.
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath();
  ctx.arc(31, -57, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(32, -58, 1.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.globalAlpha = 1;
}
