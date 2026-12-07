// Every tuning number, colour, hotspot and line in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below depends on
// the screen size. The room is a lighthouse keeper's cottage on a stormy night.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The room's vertical bands: scene, dialogue bar, inventory strip. */
export const LAYOUT = {
  sceneBottom: 588,
  dialogue: { x: 40, y: 594, width: 1200, height: 56 },
  inventory: { x: 40, y: 656, width: 1200, height: 60 },
  slotSize: 48,
  slotGap: 10,
};

/** Hotspots the player can click. `marker` is where the golden glint sits in the scene. */
export const HOTSPOTS = [
  { id: 'window', label: 'Storm Window', rect: { x: 70, y: 80, width: 230, height: 260 }, marker: { x: 185, y: 210 } },
  { id: 'oil', label: 'Oil Can', rect: { x: 872, y: 148, width: 96, height: 92 }, marker: { x: 920, y: 190 } },
  { id: 'portrait', label: 'Captain\u2019s Portrait', rect: { x: 1000, y: 95, width: 130, height: 185 }, marker: { x: 1065, y: 185 } },
  { id: 'keeper', label: 'Elias, the Keeper', rect: { x: 350, y: 205, width: 165, height: 265 }, marker: { x: 432, y: 300 } },
  { id: 'lamp', label: 'Brass Lamp', rect: { x: 872, y: 322, width: 108, height: 118 }, marker: { x: 926, y: 375 } },
  { id: 'matches', label: 'Matchbox', rect: { x: 762, y: 408, width: 76, height: 44 }, marker: { x: 800, y: 428 } },
  { id: 'chest', label: 'Sea Chest', rect: { x: 430, y: 488, width: 205, height: 100 }, marker: { x: 532, y: 535 } },
  { id: 'logbook', label: 'Captain\u2019s Logbook', rect: { x: 478, y: 462, width: 108, height: 62 }, marker: { x: 532, y: 490 }, needsOpenChest: true },
];

/** The four things the keeper can carry, in the order they sit in the strip. */
export const ITEMS = [
  { id: 'oil', name: 'Oil Can' },
  { id: 'matches', name: 'Matches' },
  { id: 'key', name: 'Brass Key' },
  { id: 'logbook', name: 'Logbook' },
];

/** Every line the keeper (or the room) says. */
export const LINES = {
  intro: 'The storm is coming in off the sea \u2014 and the lamp is dark. No ship will find the rocks tonight unless I light it.',
  oilTaken: 'The lamp\u2019s nearly dry. This oil will see us through the night.',
  oilAgain: 'I already have the oil can.',
  lampDry: 'The lamp is dry as bone. It needs oil first.',
  lampFilled: 'Oil\u2019s in the lamp. Now it needs a flame.',
  lampNoFlame: 'Oil\u2019s in. I need a flame \u2014 matches, where did I put them?',
  matchesTaken: 'Dry matches. Good \u2014 the damp gets into everything out here.',
  matchesAgain: 'I\u2019ve got the matches.',
  lampLit: 'Light! The ships will see us now.',
  lampBurning: 'The lamp burns steady and bright.',
  portraitKey: 'Something glints behind the portrait \u2014 a brass key!',
  portraitAgain: 'The captain\u2019s portrait. He\u2019d laugh at me for hiding his key behind himself.',
  chestLocked: 'Locked fast. The key must be somewhere in this room.',
  chestOpen: 'The chest gives way\u2026 the captain\u2019s logbook!',
  chestAgain: 'The chest stands open, its brass bands dull in the lamplight.',
  logbookRead: 'The last entry: \u201cIf the light fails, tell them I kept it burning as long as I could.\u201d',
  window: 'Rain hammers the glass. Somewhere out there, a ship is looking for our light.',
  wrongItem: 'That won\u2019t work here.',
  ending: 'The light is lit. The ships are safe tonight.',
};

export const KEEPER_LINES = [
  'Sixty years I\u2019ve kept this light.',
  'The sea takes, and the light gives back.',
  'My father kept this lamp. His father before him.',
];

/** Colours for the room cold (lamp dark) and warm (lamp lit); the renderer mixes them. */
export const PALETTE = {
  cold: {
    wallTop: '#2b3242', wallBottom: '#1e2330', floor: '#3a2e26', floorLine: '#2c231d',
    sky: '#101623', sea: '#0d1520', wood: '#4a3826', woodDark: '#33261a',
    brass: '#8a6d2f', paper: '#c9bfa5', text: '#e8e2d0', muted: '#9aa0ae',
  },
  warm: {
    wallTop: '#54402c', wallBottom: '#3a2b1e', floor: '#54402e', floorLine: '#402f20',
    sky: '#1a2233', sea: '#12202e', wood: '#6b4c2c', woodDark: '#4a3520',
    brass: '#d8a83c', paper: '#e8dcc0', text: '#f4ead2', muted: '#c4a882',
  },
  dialogue: '#171310', dialogueEdge: '#6b5326', gold: '#e8b73c', goldDim: '#9a7a2e',
  inventory: '#241c14', slot: '#33291d', slotEdge: '#5a4a30',
  keeperCoat: '#3d4a5c', keeperSkin: '#d9a986', keeperBeard: '#cfc8bd', keeperHat: '#2c3542',
};

export const FONT_TITLE = 'Georgia, "Times New Roman", serif';
export const FONT_BODY = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';
