// Gobble Dash — the farmer. One job: chase the turkey from the left edge.
// His gap closes when the turkey stumbles and opens when it eats or dashes.
import { GROUND_Y, FARMER_CATCH_GAP, FARMER_CLOSE_GAP } from './config.js';
import { TURKEY_X } from './turkey.js';

export function createFarmer() {
  return {
    gap: 300, // px behind the turkey
    runPhase: 0,
    grabbing: false, // caught pose
    spottedFlash: 0, // "!" alert timer
  };
}

// gap grows when the turkey pulls away, shrinks when it stumbles.
export function updateFarmer(f, dt, turkeySpeed, stumbling) {
  f.runPhase += dt * (turkeySpeed / 24);
  if (f.spottedFlash > 0) f.spottedFlash -= dt;
  // The farmer is a little slower than the turkey at full tilt, a little
  // faster when it stumbles: stumbles are what let him close in.
  const drift = stumbling ? -95 : 26;
  f.gap = Math.max(0, Math.min(430, f.gap + drift * dt));
  return f.gap;
}

export function farmerCaught(f) { return f.gap <= FARMER_CATCH_GAP; }
export function farmerClose(f) { return f.gap <= FARMER_CLOSE_GAP; }

export function drawFarmer(ctx, f, time) {
  const x = TURKEY_X - f.gap - 46;
  const y = GROUND_Y;
  const legSwing = Math.sin(f.runPhase) * 10;
  ctx.save();
  ctx.translate(x, y);

  // Legs: heavy boots pounding.
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -34); ctx.lineTo(-4 + legSwing, 0);
  ctx.moveTo(10, -34); ctx.lineTo(10 - legSwing, 0);
  ctx.stroke();

  // Overalls.
  ctx.fillStyle = '#3f6fb5';
  ctx.fillRect(-14, -72, 34, 40);
  ctx.fillStyle = '#2c4f84';
  ctx.fillRect(-14, -72, 34, 8);
  // Shirt sleeves and reaching arms.
  ctx.fillStyle = '#c94f43';
  ctx.save();
  ctx.translate(16, -62);
  ctx.rotate(-0.5 + Math.sin(f.runPhase) * 0.12);
  ctx.fillRect(0, -6, 34, 12);
  ctx.restore();
  ctx.save();
  ctx.translate(14, -52);
  ctx.rotate(-0.2 + Math.sin(f.runPhase + 1) * 0.12);
  ctx.fillRect(0, -6, 30, 12);
  ctx.restore();

  // Head with straw hat.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(4, -84, 13, 0, Math.PI * 2);
  ctx.fill();
  // Beard.
  ctx.fillStyle = '#8a8a8a';
  ctx.beginPath();
  ctx.ellipse(8, -74, 9, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Angry eye and moustache.
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath();
  ctx.arc(12, -86, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5a5a5a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(6, -78); ctx.lineTo(18, -78);
  ctx.stroke();
  // Straw hat.
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath();
  ctx.ellipse(4, -94, 24, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9b23c';
  ctx.beginPath();
  ctx.ellipse(4, -97, 13, 8, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // "!" alert when he is right behind the turkey.
  if (f.spottedFlash > 0 || f.gap <= FARMER_CLOSE_GAP) {
    const pulse = 1 + Math.sin(time * 10) * 0.12;
    ctx.save();
    ctx.translate(4, -128);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#d23b2e';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 0, 0);
    ctx.restore();
  }
  ctx.restore();
}
