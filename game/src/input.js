// Ember Clash — keyboard input. One keyboard, two players, no mouse needed.
// Tracks held keys and edge-triggered presses so a tap is never lost between frames.
export class Keyboard {
  constructor() {
    this.held = new Set();
    this.pressed = new Set();
    this.anyKey = null;
    window.addEventListener('keydown', (event) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) event.preventDefault();
      if (!event.repeat) this.pressed.add(event.code);
      this.held.add(event.code);
      this.anyKey = event.code;
    });
    window.addEventListener('keyup', (event) => {
      this.held.delete(event.code);
    });
    window.addEventListener('blur', () => {
      this.held.clear();
    });
  }

  down(code) { return this.held.has(code); }
  hit(code) { return this.pressed.has(code); }
  endFrame() { this.pressed.clear(); this.anyKey = null; }
}

// Reads one fighter's keys into a plain intent object the fighter consumes.
export function readIntent(keyboard, keys) {
  return {
    left: keyboard.down(keys.left),
    right: keyboard.down(keys.right),
    jump: keyboard.hit(keys.jump),
    block: keyboard.down(keys.block),
    jab: keyboard.hit(keys.jab),
    heavy: keyboard.hit(keys.heavy),
    bolt: keyboard.hit(keys.bolt),
  };
}

// Preventing the arrow keys from scrolling keeps the fight on the canvas.
export const PREVENTED_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'];
