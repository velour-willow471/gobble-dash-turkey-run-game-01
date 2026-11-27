// Gobble Dash — keyboard and mouse input. One job: turn presses and clicks
// into game intents, and remember what was just pressed this frame.
export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set(); // keys pressed since last consume
  const clicks = []; // {x, y} in canvas coordinates, since last consume

  function canvasPos(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  function onKeyDown(event) {
    const gameKeys = ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight', 'KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyP', 'KeyM', 'KeyR', 'Enter'];
    if (gameKeys.includes(event.code)) event.preventDefault();
    if (!event.repeat) pressed.add(event.code);
    keys.add(event.code);
  }
  function onKeyUp(event) { keys.delete(event.code); }
  function onPointerDown(event) {
    clicks.push(canvasPos(event));
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    held(code) { return keys.has(code); },
    // True once per physical press; clears after being read.
    wasPressed(code) {
      if (pressed.has(code)) { pressed.delete(code); return true; }
      return false;
    },
    jumpPressed() {
      return this.wasPressed('Space') || this.wasPressed('ArrowUp') || this.wasPressed('KeyW');
    },
    dashPressed() {
      return this.wasPressed('ShiftLeft') || this.wasPressed('ShiftRight') || this.wasPressed('KeyD');
    },
    slideHeld() {
      return keys.has('ArrowDown') || keys.has('KeyS');
    },
    anyConfirm() {
      return this.wasPressed('Enter') || this.wasPressed('Space');
    },
    // Drain queued clicks; returns array of {x, y}.
    drainClicks() {
      const out = clicks.splice(0, clicks.length);
      return out;
    },
    clearTransient() {
      pressed.clear();
      clicks.length = 0;
    },
  };
}
