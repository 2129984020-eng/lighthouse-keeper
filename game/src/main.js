// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is
// there. The game moves between three screens: title, play and paused; the ending is a
// panel over the play screen, and clicking it starts a new night.
//
// ?seed=N fixes the rain and lightning. ?shot=start|play|dialogue|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets window.__shotReady for
// a screenshot.
import { LAYOUT, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { ACTION_CONFIRM, ACTION_CYCLE, ACTION_PAUSE, createInput } from './input.js';
import { createRenderer, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(seed);
const renderer = createRenderer(canvas);

/** Which inventory slot, if any, sits under a point in the strip; -1 when none. */
function inventorySlotAt(x, y) {
  const strip = LAYOUT.inventory;
  if (y < strip.y || y > strip.y + strip.height) return -1;
  for (let index = 0; index < 4; index += 1) {
    const slotX = strip.x + 20 + index * (LAYOUT.slotSize + LAYOUT.slotGap);
    if (x >= slotX && x <= slotX + LAYOUT.slotSize) return index;
  }
  return -1;
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, (clientX, clientY) => renderer.toLogical(clientX, clientY));
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes and each line.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. The lamp is dark; light it before the ships come in.');
  }

  function handleClick(point) {
    if (screen === SCREEN_TITLE) {
      startGame();
      return;
    }
    if (screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
      return;
    }
    if (world.state.ending) {
      startGame();
      return;
    }
    const slot = inventorySlotAt(point.x, point.y);
    if (slot !== -1) {
      world.selectInventory(slot);
      return;
    }
    const acted = world.clickAt(point.x, point.y);
    if (acted !== null) announce(world.state.dialogue.text);
  }

  function cycleFocus() {
    const spots = ['window', 'oil', 'portrait', 'keeper', 'lamp', 'matches', 'chest', 'logbook'];
    const visible = spots.filter((id) => id !== 'logbook' || world.state.chestOpen);
    const current = visible.indexOf(world.state.focusId);
    const next = visible[(current + 1) % visible.length];
    world.state.focusId = next;
    announce(next);
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (actions & ACTION_PAUSE && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    }
    if (actions & ACTION_CYCLE && screen === SCREEN_PLAY) cycleFocus();
    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE) startGame();
      else if (screen === SCREEN_PAUSED) screen = SCREEN_PLAY;
      else if (world.state.ending) startGame();
      else if (world.state.focusId !== null) {
        const acted = world.useSelectedOn(world.state.focusId);
        if (acted !== null) announce(world.state.dialogue.text);
      }
    }
  }

  function step() {
    world.step(STEP);
    // Hover follows the pointer; the focused hotspot keeps its ring.
    const pointer = input.pointer();
    if (pointer.inside) {
      if (pointer.y >= LAYOUT.inventory.y) {
        const slot = inventorySlotAt(pointer.x, pointer.y);
        const held = world.inventory();
        world.state.hoverId = slot !== -1 && held[slot] !== undefined ? `item:${held[slot]}` : null;
      } else {
        world.state.hoverId = world.hotspotAt(pointer.x, pointer.y);
      }
      const overSomething = world.state.hoverId !== null;
      canvas.style.cursor = overSomething ? 'pointer' : 'default';
    } else {
      world.state.hoverId = null;
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    const click = input.takeClick();
    if (click !== null) handleClick(click);
    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen);
  }

  // Leaving the tab pauses a running game rather than letting the storm wait unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('The Lighthouse Keeper. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
