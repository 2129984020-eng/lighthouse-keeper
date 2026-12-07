// Keyboard and pointer input. Clicks are one-shot events the loop takes once, so a press
// between two frames is never lost and never counted twice; the pointer's logical position
// is tracked every move for hover. The caller supplies toLogical, which turns a client
// point into the game's 1280x720 coordinates.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_CYCLE = 4;

const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const CYCLE = new Set(['Tab']);

export function createInput(canvas, toLogical) {
  let actions = 0;
  let pointer = { x: 0, y: 0, inside: false };
  let clicked = null;

  window.addEventListener('keydown', (event) => {
    if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else if (CYCLE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CYCLE;
    } else return;
    event.preventDefault();
  });

  canvas.addEventListener('pointermove', (event) => {
    pointer = { ...toLogical(event.clientX, event.clientY), inside: true };
  });
  canvas.addEventListener('pointerleave', () => {
    pointer = { x: 0, y: 0, inside: false };
  });
  canvas.addEventListener('pointerdown', (event) => {
    clicked = toLogical(event.clientX, event.clientY);
  });

  return {
    /** The pointer's logical position (and whether it is over the canvas). */
    pointer() {
      return pointer;
    },
    /** The click since the last call, as logical coordinates, or null. */
    takeClick() {
      const taken = clicked;
      clicked = null;
      return taken;
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
