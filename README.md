# The Lighthouse Keeper

A complete, original point and click game for make.fun's best point and click game
bounty. It plays offline in a desktop browser from its own files — no library, no
network request, just a canvas and ES modules.

## The game

A storm is coming in off the sea, and the lighthouse lamp is dark. You are Elias, the
keeper, in his cottage on the night the light must not fail. Click the room to
investigate it; the keeper talks back in the dialogue bar at the bottom.

The chain: take the **oil can** from the shelf, pour it into the **brass lamp**, take
the **matchbox** from the desk and light the lamp. Something glints behind the
captain's **portrait** — a **brass key**. It opens the **sea chest**, and inside is the
captain's **logbook**. Read it to end the night.

- A painted cottage: storm window with rain and a ship on the horizon, the keeper
  himself, the portrait, the desk, the sea chest and the rug. The room warms as the
  lamp is lit, and the ship answers with its own light.
- Eight hotspots, each with a golden glint and a label on hover; wrong items get a
  refusal line, right ones advance the story.
- Inventory strip at the bottom (oil can, matches, brass key, logbook); click an item
  to select it, then click a hotspot to try it there.
- Title screen, pause (Esc or P), ending panel, and a new night on click.
- Keyboard: Tab cycles hotspots, Enter/Space uses the focused one, 1–4 selects an
  inventory item, Esc pauses. A status line announces each line for screen readers.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

## Screenshots

`shots.json` lists the four staged scenes, each a real render of the game's own code
at a fixed seed (`?shot=…&seed=1`):

| shot | scene |
| --- | --- |
| 1-start.jpg | the dark room, oil can and matches already in hand |
| 2-play.jpg | lamp filled, the key found behind the portrait |
| 3-dialogue.jpg | lamp lit, the keeper speaks |
| 4-end.jpg | the chest open, the logbook read, the light is lit |

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to `/output` and writes
`/output/dossier.json` with the vendored make.fun library.
