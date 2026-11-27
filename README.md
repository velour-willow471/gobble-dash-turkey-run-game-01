[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/velour-willow471/gobble-dash-turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/velour-willow471/gobble-dash-turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Gobble Dash — a turkey escape game

Thanksgiving is coming. You are the turkey. The farmer is coming faster.

Run 1500 m from the farmyard, through the barnyard, past the kitchen oven and
its carving knives, and reach the forest — or become dinner.

## How to play

Open `game/index.html` in a desktop browser (or `node serve.ts` and visit
http://127.0.0.1:8080/). No network, no build step, no install.

- **SPACE / CLICK / ↑** — jump (press again mid-air for a double jump)
- **SHIFT** — dash (pushes the farmer back, short cooldown)
- **↓** — slide under low trouble
- **P** — pause · **M** — mute · **R** — restart after an ending

Grab corn (+10), pumpkin pie (+50) and feathers (dash refill, farmer pushed
back). Every stumble lets the farmer close in; three lives, and if he catches
you, dinner is served. Reach 1500 m and you escape.

## What is in here

- `game/` — the playable game as static files: `index.html`, `style.css`,
  and `src/` split by job (`config`, `audio`, `input`, `turkey`, `farmer`,
  `obstacles`, `world`, `hud`, `shots`, `main`)
- `screenshots/` — four real renders of the game (title, mid-run, caught,
  escaped), taken with `test-and-shoot.mjs` in headless Chrome
- `main.ts` — the make.fun hand-in program: copies `game/` and `screenshots/`
  to the output directory and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `shots.json` — which screenshot each `?shot=` scene produces

All art is drawn in code on a canvas and all sound is synthesized with
WebAudio — no copied assets, no external requests.

Entry for the make.fun bounty
[Make the best turkey escape game](https://make.fun/c/turkey-run-game-01).
