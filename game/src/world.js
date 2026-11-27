// Gobble Dash — the world behind the run. One job: draw the scrolling
// background for each stage, farmyard to kitchen to forest edge.
import { VIEW_W, VIEW_H, GROUND_Y, makeRng } from './config.js';

// Fixed decoration seeds so the scenery is stable, not flickering.
const clouds = [];
const hills = [];
const trees = [];
{
  const rng = makeRng(20261127);
  for (let i = 0; i < 8; i++) clouds.push({ x: rng() * 1600, y: 30 + rng() * 90, s: 0.7 + rng() * 0.8 });
  for (let i = 0; i < 6; i++) hills.push({ x: rng() * 1600, w: 260 + rng() * 260, h: 50 + rng() * 60 });
  for (let i = 0; i < 10; i++) trees.push({ x: rng() * 1600, h: 60 + rng() * 70 });
}

function wrap(x, span) {
  let v = x % span;
  if (v < 0) v += span;
  return v;
}

function drawCloud(ctx, x, y, s) {
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.ellipse(x, y, 34 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 22 * s, y + 4 * s, 24 * s, 12 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 24 * s, y + 5 * s, 22 * s, 11 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawBarn(ctx, x) {
  ctx.fillStyle = '#a83c2a';
  ctx.fillRect(x, GROUND_Y - 130, 150, 130);
  ctx.beginPath();
  ctx.moveTo(x - 10, GROUND_Y - 130);
  ctx.lineTo(x + 75, GROUND_Y - 185);
  ctx.lineTo(x + 160, GROUND_Y - 130);
  ctx.closePath();
  ctx.fillStyle = '#7a2a1e';
  ctx.fill();
  ctx.strokeStyle = '#e8e4da';
  ctx.lineWidth = 4;
  ctx.strokeRect(x + 55, GROUND_Y - 78, 40, 78);
  ctx.beginPath();
  ctx.moveTo(x + 55, GROUND_Y - 78); ctx.lineTo(x + 95, GROUND_Y);
  ctx.moveTo(x + 95, GROUND_Y - 78); ctx.lineTo(x + 55, GROUND_Y);
  ctx.stroke();
}

function drawTree(ctx, x, h) {
  ctx.fillStyle = '#6b4a2b';
  ctx.fillRect(x - 5, GROUND_Y - h * 0.45, 10, h * 0.45);
  ctx.fillStyle = '#3f7d3a';
  ctx.beginPath();
  ctx.arc(x, GROUND_Y - h * 0.7, h * 0.36, 0, Math.PI * 2);
  ctx.arc(x - h * 0.2, GROUND_Y - h * 0.5, h * 0.26, 0, Math.PI * 2);
  ctx.arc(x + h * 0.2, GROUND_Y - h * 0.5, h * 0.26, 0, Math.PI * 2);
  ctx.fill();
}

function drawKitchenWall(ctx, stage, camX) {
  // Warm tiles and a hanging row of ominous knives.
  ctx.fillStyle = '#d9c9a8';
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  ctx.strokeStyle = 'rgba(120, 90, 60, 0.35)';
  ctx.lineWidth = 2;
  for (let y = 0; y < GROUND_Y; y += 46) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke();
  }
  for (let x = -((camX * 0.3) % 92); x < VIEW_W; x += 92) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, GROUND_Y); ctx.stroke();
  }
  // A shelf with jars, and one big hanging knife silhouette.
  ctx.fillStyle = '#8a5a3b';
  ctx.fillRect(0, 96, VIEW_W, 10);
  for (let i = 0; i < 5; i++) {
    const jx = wrap(120 + i * 190 - camX * 0.3, VIEW_W + 200) - 100;
    ctx.fillStyle = ['#c94f43', '#e8a33d', '#4f7d4a', '#3f6fb5', '#c96a1e'][i];
    ctx.fillRect(jx, 62, 26, 34);
  }
  ctx.fillStyle = '#3a3a40';
  ctx.beginPath();
  ctx.moveTo(700, 140); ctx.lineTo(716, 200); ctx.lineTo(724, 140);
  ctx.closePath(); ctx.fill();
}

export function drawWorld(ctx, stage, camX, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, stage.skyTop);
  sky.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y + 2);

  if (stage.name === 'KITCHEN') {
    drawKitchenWall(ctx, stage, camX);
  } else {
    for (const c of clouds) {
      const x = wrap(c.x - camX * 0.15, VIEW_W + 200) - 100;
      drawCloud(ctx, x, c.y, c.s);
    }
    // Sun, low and autumnal.
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(830, 74, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 215, 106, 0.35)';
    ctx.beginPath();
    ctx.arc(830, 74, 44, 0, Math.PI * 2);
    ctx.fill();

    for (const h of hills) {
      const x = wrap(h.x - camX * 0.35, VIEW_W + 600) - 300;
      ctx.fillStyle = 'rgba(90, 140, 80, 0.5)';
      ctx.beginPath();
      ctx.ellipse(x, GROUND_Y + 6, h.w / 2, h.h, 0, Math.PI, Math.PI * 2);
      ctx.fill();
    }
    if (stage.name === 'FARMYARD') drawBarn(ctx, wrap(500 - camX * 0.55, VIEW_W + 500) - 250);
    for (const t of trees) {
      const x = wrap(t.x - camX * 0.7, VIEW_W + 200) - 100;
      drawTree(ctx, x, t.h);
    }
  }

  // Ground: a dirt strip with grass tufts, scrolling at full speed.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(0, GROUND_Y, VIEW_W, 6);
  const rng = makeRng(7);
  for (let i = 0; i < 40; i++) {
    const gx = wrap(i * 97 + rng() * 40 - camX, VIEW_W + 40) - 20;
    ctx.strokeStyle = stage.name === 'KITCHEN' ? 'rgba(60,30,20,0.5)' : 'rgba(40,90,40,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx, GROUND_Y + 14 + (i % 5) * 12);
    ctx.lineTo(gx + 4, GROUND_Y + 6 + (i % 5) * 12);
    ctx.stroke();
  }
}
