// The game's rules and state, with no drawing and no browser in it: the keeper's cottage,
// the puzzle chain (oil -> lamp -> matches -> lit lamp -> key -> chest -> logbook), the
// dialogue line, the inventory and the room's slow ambience (rain, lightning, lamplight).
// step() advances one fixed step. Nothing here allocates after createWorld returns.

import { HOTSPOTS, ITEMS, KEEPER_LINES, LINES } from './config.js';
import { createRandom } from './random.js';

/** Which item, if any, a hotspot wants before it does its main thing. */
const NEEDS_ITEM = { lamp: 'oil', chest: 'key' };

/** Rain streaks on the window: fixed positions from the seed, slid by elapsed time. */
const RAIN_COUNT = 26;

export function createWorld(seed = 1) {
  const state = {
    seed,
    elapsed: 0,
    lampFilled: false,
    lampLit: false,
    hasOil: false,
    hasMatches: false,
    hasKey: false,
    hasLogbook: false,
    chestOpen: false,
    ending: false,
    selected: null,
    hoverId: null,
    focusId: null,
    dialogue: { speaker: 'Elias, the keeper', text: LINES.intro },
    keeperLineIndex: 0,
    glow: 0.12,
    flash: 0,
    flashAt: 3,
    rain: [],
  };
  let random = createRandom(seed);

  function reset() {
    random = createRandom(seed);
    state.elapsed = 0;
    state.lampFilled = false;
    state.lampLit = false;
    state.hasOil = false;
    state.hasMatches = false;
    state.hasKey = false;
    state.hasLogbook = false;
    state.chestOpen = false;
    state.ending = false;
    state.selected = null;
    state.hoverId = null;
    state.focusId = null;
    state.dialogue = { speaker: 'Elias, the keeper', text: LINES.intro };
    state.keeperLineIndex = 0;
    state.glow = 0.12;
    state.flash = 0;
    state.flashAt = 3 + random() * 4;
    state.rain = [];
    for (let index = 0; index < RAIN_COUNT; index += 1) {
      state.rain.push({ x: random(), y: random(), speed: 0.5 + random() * 0.9, length: 14 + random() * 22 });
    }
  }

  function say(text, speaker = 'Elias, the keeper') {
    state.dialogue = { speaker, text };
  }

  /** The items in the strip, in their fixed order. */
  function inventory() {
    const held = [];
    if (state.hasOil) held.push('oil');
    if (state.hasMatches) held.push('matches');
    if (state.hasKey) held.push('key');
    if (state.hasLogbook) held.push('logbook');
    return held;
  }

  function hasItem(id) {
    return inventory().includes(id);
  }

  /** Run a hotspot's own action (no item in hand). Returns the hotspot id, or null. */
  function activateHotspot(id) {
    if (id === 'logbook' && !state.chestOpen) return null;
    if (id === 'oil') {
      if (state.hasOil) say(LINES.oilAgain);
      else {
        state.hasOil = true;
        say(LINES.oilTaken);
      }
      return id;
    }
    if (id === 'lamp') {
      if (!state.lampFilled) {
        if (state.hasOil) {
          state.lampFilled = true;
          say(LINES.lampFilled);
        } else say(LINES.lampDry);
      } else if (!state.lampLit) {
        if (state.hasMatches) {
          state.lampLit = true;
          say(LINES.lampLit);
        } else say(LINES.lampNoFlame);
      } else say(LINES.lampBurning);
      return id;
    }
    if (id === 'matches') {
      if (state.hasMatches) say(LINES.matchesAgain);
      else {
        state.hasMatches = true;
        say(LINES.matchesTaken);
      }
      return id;
    }
    if (id === 'portrait') {
      if (state.hasKey) say(LINES.portraitAgain);
      else {
        state.hasKey = true;
        say(LINES.portraitKey);
      }
      return id;
    }
    if (id === 'chest') {
      if (state.chestOpen) say(LINES.chestAgain);
      else if (state.hasKey) {
        state.chestOpen = true;
        state.hasLogbook = true;
        say(LINES.chestOpen);
      } else say(LINES.chestLocked);
      return id;
    }
    if (id === 'logbook') {
      if (!state.ending) {
        state.ending = true;
        say(LINES.logbookRead, 'The captain\u2019s logbook');
      } else say(LINES.logbookRead, 'The captain\u2019s logbook');
      return id;
    }
    if (id === 'window') {
      say(LINES.window, 'The storm');
      return id;
    }
    if (id === 'keeper') {
      say(KEEPER_LINES[state.keeperLineIndex % KEEPER_LINES.length]);
      state.keeperLineIndex += 1;
      return id;
    }
    return null;
  }

  /** Try the selected inventory item on a hotspot; falls back to the hotspot's own action. */
  function useSelectedOn(id) {
    const item = state.selected;
    if (item === null) return activateHotspot(id);
    if (id === 'logbook' && !state.chestOpen) return null;
    const wanted = NEEDS_ITEM[id];
    if (wanted !== undefined && item === wanted) {
      state.selected = null;
      return activateHotspot(id);
    }
    if (id === 'lamp' && state.lampFilled && !state.lampLit && item === 'matches') {
      state.selected = null;
      return activateHotspot(id);
    }
    if (id === 'logbook' && item === 'logbook') {
      state.selected = null;
      return activateHotspot(id);
    }
    say(LINES.wrongItem);
    return id;
  }

  /** Which hotspot, if any, sits under a point in the scene (smallest first, so the logbook wins over the chest). */
  function hotspotAt(x, y) {
    let found = null;
    let foundArea = Infinity;
    for (const spot of HOTSPOTS) {
      if (spot.needsOpenChest && !state.chestOpen) continue;
      const r = spot.rect;
      if (x >= r.x && x <= r.x + r.width && y >= r.y && y <= r.y + r.height) {
        const area = r.width * r.height;
        if (area < foundArea) {
          foundArea = area;
          found = spot.id;
        }
      }
    }
    return found;
  }

  /** Click at scene coordinates: returns the hotspot id acted on, or null. */
  function clickAt(x, y) {
    const id = hotspotAt(x, y);
    if (id === null) return null;
    return useSelectedOn(id);
  }

  /** Pick an inventory item by its index in the strip; returns the item id or null. */
  function selectInventory(index) {
    const held = inventory();
    if (index < 0 || index >= held.length) return null;
    const id = held[index];
    state.selected = state.selected === id ? null : id;
    return state.selected;
  }

  function itemName(id) {
    const item = ITEMS.find((entry) => entry.id === id);
    return item === undefined ? id : item.name;
  }

  function step(dt) {
    state.elapsed += dt;
    const target = state.lampLit ? 1 : 0.12;
    state.glow += (target - state.glow) * Math.min(1, dt * 1.5);
    if (state.flash > 0) state.flash = Math.max(0, state.flash - dt * 3);
    else if (state.elapsed >= state.flashAt) {
      state.flash = 1;
      state.flashAt = state.elapsed + 4 + random() * 6;
    }
  }

  reset();

  return { state, reset, say, inventory, hasItem, activateHotspot, useSelectedOn, hotspotAt, clickAt, selectInventory, itemName, step };
}
