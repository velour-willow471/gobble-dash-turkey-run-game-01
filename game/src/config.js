// Gobble Dash — tuning constants for the turkey escape run.
// One job: every number the game balances on, in one place.
export const VIEW_W = 960;
export const VIEW_H = 540;
export const GROUND_Y = 452;
export const PIXELS_PER_METER = 40;

export const GRAVITY = 2600;
export const JUMP_VELOCITY = -880;
export const DOUBLE_JUMP_VELOCITY = -760;
export const SLIDE_TIME = 0.55;
export const DASH_TIME = 0.28;
export const DASH_COOLDOWN = 2.2;
export const DASH_SPEED_BONUS = 260;

export const BASE_SPEED = 265;
export const SPEED_PER_STAGE = 26;
export const MAX_SPEED = 470;
export const STUMBLE_TIME = 0.65;
export const STUMBLE_SLOW = 0.55;
export const INVULNERABLE_TIME = 1.3;

export const START_LIVES = 3;
export const START_FARMER_GAP = 300; // px of breathing room behind the turkey
export const FARMER_CATCH_GAP = 26;
export const FARMER_CLOSE_GAP = 120; // under this the farmer is "right behind you"
export const ESCAPE_DISTANCE_M = 1500;

// Stages: [name, fromMeters, skyTop, skyBottom, ground, accent]
export const STAGES = [
  { name: 'FARMYARD', from: 0, skyTop: '#7ec8ee', skyBottom: '#dff3ff', ground: '#79b657', accent: '#e8a33d' },
  { name: 'BARNYARD', from: 400, skyTop: '#f2b879', skyBottom: '#ffe9c4', ground: '#c98f4e', accent: '#a4552f' },
  { name: 'KITCHEN', from: 900, skyTop: '#8a5a3b', skyBottom: '#c98d5f', ground: '#7a4a30', accent: '#e8e0d0' },
  { name: 'FOREST EDGE', from: 1400, skyTop: '#5d8f6a', skyBottom: '#cfe8c0', ground: '#4f7d4a', accent: '#f2c14e' },
];

export function stageFor(distanceM) {
  let stage = STAGES[0];
  for (const s of STAGES) if (distanceM >= s.from) stage = s;
  return stage;
}

export function speedFor(distanceM) {
  const stageIndex = STAGES.indexOf(stageFor(distanceM));
  return Math.min(MAX_SPEED, BASE_SPEED + stageIndex * SPEED_PER_STAGE + distanceM * 0.02);
}

// Small seeded RNG (mulberry32) so screenshot scenes are reproducible.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
