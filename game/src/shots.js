// The screenshot scenes behind ?shot=start|play|dialogue|end. Each one plays the real rules
// forward from a fresh world with a fixed script of hotspot taps, at a fixed elapsed time,
// so the frame is what a short game really looks like and the same seed always gives the
// same frame. Every scene shows the painted room, the keeper, the hotspots, a dialogue line
// and at least two objects in the inventory strip.

import { SCREEN_PLAY } from './render.js';

/** Hotspot taps, in order, and the room's clock for each scene. */
const SCENES = {
  start: { taps: ['oil', 'matches'], elapsed: 2 },
  play: { taps: ['oil', 'matches', 'lamp', 'portrait'], elapsed: 6 },
  dialogue: { taps: ['oil', 'matches', 'lamp', 'lamp', 'keeper'], elapsed: 9 },
  end: { taps: ['oil', 'matches', 'lamp', 'lamp', 'portrait', 'chest', 'logbook'], elapsed: 12 },
};

/**
 * Set `world` to the named scene (start, play, dialogue or end; any other name is start)
 * and return the screen to draw over it.
 */
export function stageShot(name, world) {
  const scene = SCENES[name] ?? SCENES.start;
  world.reset();
  for (const tap of scene.taps) world.activateHotspot(tap);
  world.state.elapsed = scene.elapsed;
  // The lamp's glow is caught up to its lit state so the frame matches the moment.
  world.state.glow = world.state.lampLit ? 1 : 0.12;
  return { screen: SCREEN_PLAY };
}
