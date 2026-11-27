// Gobble Dash — obstacles and pickups. One job: spawn, move and draw everything
// the turkey must dodge or grab, and decide what it hits.
import { GROUND_Y, VIEW_W, makeRng } from './config.js';

// Obstacle kinds. height is above the ground; knife falls from the sky.
export const OBSTACLE_TYPES = {
  fence: { w: 26, h: 52, score: 15 },
  hay: { w: 58, h: 40, score: 15 },
  pumpkin: { w: 44, h: 34, score: 15 },
  oven: { w: 84, h: 96, score: 25 },
  knife: { w: 30, h: 120, score: 30 },
};

export function pickObstacleKind(stageName, rng) {
  const table = {
    FARMYARD: ['fence', 'fence', 'hay', 'pumpkin'],
    BARNYARD: ['fence', 'hay', 'pumpkin', 'pumpkin', 'knife'],
    KITCHEN: ['oven', 'knife', 'knife', 'hay', 'oven'],
    'FOREST EDGE': ['fence', 'hay', 'pumpkin', 'knife'],
  };
  const list = table[stageName] || table.FARMYARD;
  return list[Math.floor(rng() * list.length)];
}

export function createField(seed) {
  return {
    rng: makeRng(seed),
    obstacles: [],
    pickups: [],
    spawnTimer: 1.1,
    knifeDrops: [], // {x, y, vy, landed} falling carving knives
  };
}

export function resetField(field, seed) {
  field.rng = makeRng(seed);
  field.obstacles = [];
  field.pickups = [];
  field.spawnTimer = 1.1;
  field.knifeDrops = [];
}

function spawnPickupRow(field, x, kind) {
  if (kind === 'corn') {
    for (let i = 0; i < 4; i++) field.pickups.push({ kind: 'corn', x: x + i * 34, y: GROUND_Y - 96, taken: false });
  } else if (kind === 'pie') {
    field.pickups.push({ kind: 'pie', x, y: GROUND_Y - 150, taken: false });
  } else if (kind === 'feather') {
    field.pickups.push({ kind: 'feather', x, y: GROUND_Y - 110, taken: false });
  }
}

export function updateField(field, dt, speed, distanceM, stageName) {
  const rng = field.rng;
  // Spawn cadence tightens as the run goes on.
  field.spawnTimer -= dt;
  if (field.spawnTimer <= 0) {
    const kind = pickObstacleKind(stageName, rng);
    const def = OBSTACLE_TYPES[kind];
    const x = VIEW_W + 60 + rng() * 120;
    field.obstacles.push({ kind, x, y: GROUND_Y - def.h, w: def.w, h: def.h, passed: false, wobble: rng() * Math.PI * 2 });
    // A knife obstacle also drops a real blade from the sky at its spot.
    if (kind === 'knife') {
      field.knifeDrops.push({ x: x + 4, y: -90, vy: 0, landed: false, flash: 0.9 });
    }
    // Pickups trail behind roughly every other obstacle.
    const roll = rng();
    if (roll < 0.45) spawnPickupRow(field, x + 150 + rng() * 80, 'corn');
    else if (roll < 0.58) spawnPickupRow(field, x + 170, 'pie');
    else if (roll < 0.68) spawnPickupRow(field, x + 170, 'feather');
    const baseGap = Math.max(0.62, 1.35 - distanceM * 0.00035);
    field.spawnTimer = baseGap + rng() * 0.5;
  }

  for (const o of field.obstacles) o.x -= speed * dt;
  for (const p of field.pickups) p.x -= speed * dt;
  for (const k of field.knifeDrops) {
    if (!k.landed) {
      k.vy += 2600 * dt;
      k.y += k.vy * dt;
      if (k.y >= GROUND_Y - 118) { k.y = GROUND_Y - 118; k.landed = true; }
    }
    if (k.flash > 0) k.flash -= dt;
    k.x -= speed * dt;
  }
  field.obstacles = field.obstacles.filter((o) => o.x + o.w > -80);
  field.pickups = field.pickups.filter((p) => !p.taken && p.x > -40);
  field.knifeDrops = field.knifeDrops.filter((k) => k.x > -60);
}

function drawFence(ctx, o, time) {
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(o.x, o.y, 6, o.h);
  ctx.fillRect(o.x + o.w - 6, o.y, 6, o.h);
  ctx.fillStyle = '#a9713f';
  ctx.fillRect(o.x - 2, o.y + 8, o.w + 4, 8);
  ctx.fillRect(o.x - 2, o.y + 28, o.w + 4, 8);
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.arc(o.x + o.w / 2, o.y - 4, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawHay(ctx, o, time) {
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2 + 6, o.w / 2, o.h / 2, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a97a1e';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.arc(o.x + o.w / 2, o.y + o.h + 4, (o.w / 2) * (0.5 + Math.abs(i) * 0.25), Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
}

function drawPumpkin(ctx, o, time) {
  ctx.fillStyle = '#e07b1f';
  ctx.beginPath();
  ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2 + 4, o.w / 2, o.h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b85c1a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(o.x + o.w / 2, o.y + 4);
  ctx.quadraticCurveTo(o.x + o.w / 2 - 8, o.y + o.h / 2, o.x + o.w / 2, o.y + o.h);
  ctx.stroke();
  ctx.fillStyle = '#4f7d4a';
  ctx.fillRect(o.x + o.w / 2 - 3, o.y - 6, 6, 10);
}

function drawOven(ctx, o, time) {
  // A hot oven, door glowing: the kitchen's own trap.
  ctx.fillStyle = '#5a5a60';
  ctx.fillRect(o.x, o.y, o.w, o.h);
  ctx.fillStyle = '#3a3a40';
  ctx.fillRect(o.x + 6, o.y + 6, o.w - 12, 18);
  const glow = 0.55 + Math.sin(time * 6 + o.wobble) * 0.25;
  ctx.fillStyle = `rgba(255, ${Math.floor(120 + glow * 80)}, 30, ${glow})`;
  ctx.fillRect(o.x + 12, o.y + 32, o.w - 24, o.h - 44);
  ctx.strokeStyle = '#2a2a2e';
  ctx.lineWidth = 3;
  ctx.strokeRect(o.x + 12, o.y + 32, o.w - 24, o.h - 44);
  ctx.fillStyle = '#e8e4da';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', o.x + o.w / 2, o.y + 18);
}

function drawKnifeObstacle(ctx, o, time) {
  // A carving knife stuck in the ground, wobbling, daring the turkey.
  const tilt = Math.sin(time * 3 + o.wobble) * 0.08;
  ctx.save();
  ctx.translate(o.x + o.w / 2, o.y + o.h);
  ctx.rotate(tilt);
  ctx.fillStyle = '#c8ccd4';
  ctx.beginPath();
  ctx.moveTo(-4, 0); ctx.lineTo(-9, -84); ctx.lineTo(0, -104); ctx.lineTo(9, -84); ctx.lineTo(4, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(-6, -118, 12, 18);
  ctx.restore();
}

export function drawObstacles(ctx, field, time) {
  for (const o of field.obstacles) {
    if (o.kind === 'fence') drawFence(ctx, o, time);
    else if (o.kind === 'hay') drawHay(ctx, o, time);
    else if (o.kind === 'pumpkin') drawPumpkin(ctx, o, time);
    else if (o.kind === 'oven') drawOven(ctx, o, time);
    else if (o.kind === 'knife') drawKnifeObstacle(ctx, o, time);
  }
  for (const k of field.knifeDrops) {
    // Telegraph: a red shadow marks where the blade will land.
    if (!k.landed && k.flash > 0) {
      ctx.fillStyle = `rgba(210, 59, 46, ${Math.min(0.5, k.flash)})`;
      ctx.beginPath();
      ctx.ellipse(k.x + 12, GROUND_Y + 4, 26, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.save();
    ctx.translate(k.x + 12, k.y + 60);
    ctx.rotate(Math.PI);
    ctx.fillStyle = '#c8ccd4';
    ctx.beginPath();
    ctx.moveTo(-5, 0); ctx.lineTo(-10, -50); ctx.lineTo(0, -66); ctx.lineTo(10, -50); ctx.lineTo(5, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5a3a22';
    ctx.fillRect(-7, 0, 14, 16);
    ctx.restore();
  }
}

export function drawPickups(ctx, field, time) {
  for (const p of field.pickups) {
    if (p.taken) continue;
    const bobY = Math.sin(time * 5 + p.x * 0.05) * 4;
    if (p.kind === 'corn') {
      ctx.fillStyle = '#f2c14e';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + bobY, 9, 14, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4f7d4a';
      ctx.fillRect(p.x - 3, p.y + bobY + 10, 6, 8);
    } else if (p.kind === 'pie') {
      ctx.fillStyle = '#c96a1e';
      ctx.beginPath();
      ctx.moveTo(p.x - 16, p.y + bobY + 8);
      ctx.lineTo(p.x + 16, p.y + bobY + 8);
      ctx.lineTo(p.x, p.y + bobY - 14);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e8a33d';
      ctx.beginPath();
      ctx.arc(p.x, p.y + bobY + 8, 16, 0, Math.PI);
      ctx.fill();
    } else if (p.kind === 'feather') {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + bobY, 7, 15, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c8ccd4';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y + bobY - 14); ctx.lineTo(p.x, p.y + bobY + 14);
      ctx.stroke();
    }
  }
}

// AABB test with a little forgiveness on both sides.
export function overlaps(a, b) {
  return a.x < b.x + b.w - 4 && a.x + a.w - 4 > b.x && a.y < b.y + b.h - 4 && a.y + a.h - 4 > b.y;
}
