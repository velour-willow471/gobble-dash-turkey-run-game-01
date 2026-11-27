// Gobble Dash — the HUD and the screens. One job: everything the player
// reads — score, distance, lives, stage, farmer threat — plus the title,
// caught and escaped screens with their buttons.
import { VIEW_W, VIEW_H, GROUND_Y, FARMER_CLOSE_GAP } from './config.js';

export function drawHud(ctx, g, time) {
  ctx.save();
  // Top bar.
  ctx.fillStyle = 'rgba(20, 16, 10, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, 56);
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SCORE ${Math.floor(g.score)}`, 18, 29);
  ctx.fillText(`${Math.floor(g.distanceM)} m`, 250, 29);
  ctx.fillText(g.stage.name, 400, 29);
  // Lives as hearts.
  for (let i = 0; i < g.maxLives; i++) {
    const x = 640 + i * 32;
    const y = 28;
    ctx.fillStyle = i < g.lives ? '#e8452c' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(x, y + 7);
    ctx.bezierCurveTo(x - 11, y - 3, x - 6, y - 12, x, y - 5);
    ctx.bezierCurveTo(x + 6, y - 12, x + 11, y - 3, x, y + 7);
    ctx.fill();
  }
  // Dash cooldown pip.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(750, 20, 60, 16);
  ctx.fillStyle = g.turkey.dashCooldown <= 0 ? '#7ed0ff' : '#3f6fb5';
  const dashFrac = 1 - Math.max(0, g.turkey.dashCooldown) / 2.2;
  ctx.fillRect(750, 20, 60 * dashFrac, 16);
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DASH', 780, 29);

  // Farmer threat bar: how close the farmer is behind you.
  const threat = 1 - g.farmer.gap / 430;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(830, 20, 110, 16);
  ctx.fillStyle = threat > 0.7 ? '#e8452c' : '#e8a33d';
  ctx.fillRect(830, 20, 110 * threat, 16);
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('FARMER', 885, 29);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // Flash warnings.
  if (g.farmer.gap <= FARMER_CLOSE_GAP && g.state === 'playing') {
    const a = 0.5 + Math.sin(time * 10) * 0.3;
    ctx.fillStyle = `rgba(210, 59, 46, ${a})`;
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HE IS RIGHT BEHIND YOU — RUN!', VIEW_W / 2, 96);
    ctx.textAlign = 'left';
  }
  if (g.toastTimer > 0) {
    ctx.globalAlpha = Math.min(1, g.toastTimer * 2);
    ctx.fillStyle = '#fff6e0';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(g.toast, VIEW_W / 2, 130);
    ctx.textAlign = 'left';
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawButton(ctx, b, label, sub) {
  ctx.save();
  ctx.fillStyle = b.hover ? '#f2c14e' : '#e8a33d';
  ctx.strokeStyle = '#7a4a22';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#4a2c12';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, b.x + b.w / 2, b.y + b.h / 2 - (sub ? 8 : 0));
  if (sub) {
    ctx.font = '15px sans-serif';
    ctx.fillText(sub, b.x + b.w / 2, b.y + b.h / 2 + 18);
  }
  ctx.restore();
}

export const TITLE_BUTTON = { x: VIEW_W / 2 - 130, y: 400, w: 260, h: 64 };
export const RESTART_BUTTON = { x: VIEW_W / 2 - 130, y: 408, w: 260, h: 64 };

export function drawTitle(ctx, g, time) {
  ctx.save();
  // Warm title backdrop.
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, '#f2b879');
  sky.addColorStop(1, '#ffe9c4');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // A big friendly turkey, front and centre, clear of the title text.
  ctx.save();
  ctx.translate(VIEW_W / 2 - 34, 306);
  ctx.scale(1.8, 1.8);
  const featherColors = ['#c96a1e', '#e8a33d', '#8a5a2b', '#d97b2f', '#b85c1a'];
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(-26, -22);
    ctx.rotate(i * 0.38 - 0.5);
    ctx.fillStyle = featherColors[i + 2];
    ctx.beginPath();
    ctx.ellipse(0, -26, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#a9713f';
  ctx.beginPath();
  ctx.ellipse(0, -24, 30, 21, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.arc(28, -54, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8912d';
  ctx.beginPath();
  ctx.moveTo(36, -56); ctx.lineTo(50, -51); ctx.lineTo(36, -48);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d23b2e';
  ctx.beginPath();
  ctx.ellipse(36, -44, 4, 7, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath();
  ctx.arc(31, -57, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // The farmer lurking at the edge, knife glinting.
  ctx.save();
  ctx.translate(120, GROUND_Y - 10);
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -34); ctx.lineTo(-10, 0);
  ctx.moveTo(10, -34); ctx.lineTo(16, 0);
  ctx.stroke();
  ctx.fillStyle = '#3f6fb5';
  ctx.fillRect(-14, -72, 34, 40);
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(4, -84, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath();
  ctx.ellipse(4, -94, 24, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#7a2a1e';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('GOBBLE DASH', VIEW_W / 2, 88);
  ctx.fillStyle = '#4a2c12';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', VIEW_W / 2, 130);
  ctx.font = '18px sans-serif';
  ctx.fillText('Run 1500 m from the farmyard, through the barn, past the oven — and don\'t get carved.', VIEW_W / 2, 158);
  ctx.fillText('SPACE / CLICK jump (twice for a double jump)   •   SHIFT dash   •   DOWN slide   •   M mute', VIEW_W / 2, 330);
  ctx.fillText('Grab corn, pie and feathers. A stumble lets the farmer close in. Three lives.', VIEW_W / 2, 358);
  ctx.fillText('Best run so far: ' + g.bestScore + ' pts  •  ' + Math.floor(g.bestDistance) + ' m', VIEW_W / 2, 384);

  const hover = g.hoverButton === 'start';
  drawButton(ctx, { ...TITLE_BUTTON, hover }, 'START THE RUN', 'or press SPACE');
  ctx.restore();
}

export function drawEnd(ctx, g, time) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 12, 8, 0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  if (g.state === 'caught') {
    ctx.fillStyle = '#ff6b57';
    ctx.font = 'bold 58px sans-serif';
    ctx.fillText('CAUGHT!', VIEW_W / 2, 130);
    ctx.fillStyle = '#fff6e0';
    ctx.font = '22px sans-serif';
    ctx.fillText('The farmer got you. Dinner is served — and it is you.', VIEW_W / 2, 176);
  } else {
    ctx.fillStyle = '#8fe388';
    ctx.font = 'bold 58px sans-serif';
    ctx.fillText('ESCAPED!', VIEW_W / 2, 130);
    ctx.fillStyle = '#fff6e0';
    ctx.font = '22px sans-serif';
    ctx.fillText('You made it to the forest. No oven, no knife — just freedom.', VIEW_W / 2, 176);
  }
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`Score ${Math.floor(g.score)}    •    Distance ${Math.floor(g.distanceM)} m    •    Best ${g.bestScore}`, VIEW_W / 2, 236);
  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#ffd76a';
  if (g.state === 'caught') ctx.fillText('Tip: jump the fences early, dash past the oven, and never stumble twice in a row.', VIEW_W / 2, 272);
  else ctx.fillText('A clean escape! Run it again and beat your score — the farmer is already sharpening.', VIEW_W / 2, 272);

  const hover = g.hoverButton === 'restart';
  drawButton(ctx, { ...RESTART_BUTTON, hover }, 'RUN AGAIN', 'or press R');
  ctx.restore();
}

export function drawPaused(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 12, 8, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 44px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', VIEW_W / 2, VIEW_H / 2 - 10);
  ctx.font = '18px sans-serif';
  ctx.fillText('Press P to keep running', VIEW_W / 2, VIEW_H / 2 + 28);
  ctx.restore();
}
