# REPORT — The Lighthouse Keeper (point-and-click game, $100)

Field: https://make.fun/bounty/best-point-and-click-game-20261206-2000
Deadline: 2026-12-08 04:00 Beijing. Built 2026-12-07, after the user approved
continuing past the execution-risk check (main chat 12:25).

## What it is

A complete, original point and click game: the keeper's cottage on a stormy night.
Puzzle chain — oil can → fill the lamp → matches → light the lamp → key behind the
portrait → sea chest → captain's logbook → ending. Eight hotspots, dialogue bar,
four-slot inventory strip, title / pause / ending screens, keyboard play
(Tab cycles, Enter uses, 1–4 selects, Esc pauses). All canvas 2D, no library, no
network request. The starter's dodge-and-collect game was NOT reused.

## Files (repo root)

- `game/index.html` + `game/src/` — config, random, world, input, render, shots,
  main (7 modules, 51,893 bytes of source)
- `main.ts`, `serve.ts`, `shots.json`, `LICENSE` (MIT), `README.md`, this file
- `vendor/makefun-game.ts` — the kit's copy, byte-identical, untouched
- `screenshots/` — 4 real renders, see below
- Not in the repo: `kit.tgz`, the unpacked kit dir, `shotter/` (screenshot tooling),
  `tests/` (logic tests), `out/` (generated dossier output)

## Verification

### 1. Syntax — `node --check` on all 7 game modules: pass
`main.ts` / `serve.ts` are erasable TypeScript in the kit's own pattern; they run
under Node 24's type stripping (see dossier run below).

### 2. Headless logic tests — `node --test tests/logic.test.mjs`: 9/9 pass
- fresh world: dark lamp, empty inventory, intro line
- full chain in order: oil → fill → matches → lit → key → chest → logbook → ending
- wrong order: lamp stays dry, chest stays locked
- clickAt resolves coordinates; the logbook spot is dead until the chest opens
- inventory select toggles; a wrong item is refused with a line
- keeper cycles his three lines; same seed + same taps = identical state
- step() advances the clock and warms the lamplight past 0.9
- every staged shot holds 2+ inventory objects and a dialogue line

### 3. Real-browser playthrough — Playwright + headless Chromium: pass
`node shotter/shoot.mjs` served the game, opened it, clicked the title, then the
whole chain by mouse at canvas coordinates. Every step produced its line:

- oil can → "The lamp's nearly dry. This oil will see us through the night."
- lamp (fill it) → "Oil's in the lamp. Now it needs a flame."
- matchbox → "Dry matches. Good — the damp gets into everything out here."
- lamp (light it) → "Light! The ships will see us now."
- portrait → "Something glints behind the portrait — a brass key!"
- sea chest → "The chest gives way… the captain's logbook!"
- logbook → "The last entry: "If the light fails, tell them I kept it burning as long as I could.""
- click after the ending → new night starts ("Playing. The lamp is dark…")
- No page errors, no console errors.

### 4. Screenshots — 4 JPEGs, real renders of the game's own code, all seen by eye
| file | bytes | shows |
| --- | --- | --- |
| 1-start.jpg | 51,604 | dark room, keeper, oil can + matches in the strip, dialogue line |
| 2-play.jpg | 51,550 | lamp filled, key found, 3 objects in the strip |
| 3-dialogue.jpg | 52,697 | lamp lit, warm room, ship's light in the window, keeper's line |
| 4-end.jpg | 50,419 | ending panel "THE LIGHT IS LIT", 4 objects, open chest + logbook |

All four are 1280×720 and under the 256 KiB cap. Every frame shows the painted
scene, the character, three or more usable-looking hotspots (gold glints), a
dialogue line and an inventory strip with at least two objects — the judge's first
criterion. Re-shot determinism: the ?shot= scenes fix seed=1 and a fixed elapsed
time; the dossier run below reproduced byte-identical output across two runs.

### 5. Serve — `node serve.ts` + curl: pass
Served game/ on 127.0.0.1:8901 during the screenshot run; index and all modules
returned 200 (the shotter run fetched them).

### 6. Dossier — `MAKEFUN_OUTPUT_DIR=out node main.ts`: exit 0
- `out/dossier.json`: 329,719 bytes (cap 1.5 MiB), schema `makefun/dossier/v1`
- cover index 0, 4 images, text 52,491 bytes (cap 163,840) — all 8 sources whole,
  no truncation; Game block: 8 source files, 51,893 bytes, 0 vendored
- Determinism: two runs → identical sha256
  `7a82a2e2af6d316a52956b636bdbade62a42039b564d28ddbc753e47f7cbcb3b`

## Honest assessment

A solid, complete entry that meets the brief head-on: the screenshots carry all five
elements of the first criterion in every frame, the puzzle is a real chain (not a
single click), and the room visibly changes as the lamp is lit. Weaknesses: the
painted figures are simple vector shapes rather than rich illustration, and the game
is short (seven clicks to the ending). It should place in the paid 50 on completeness
alone; a top-10 finish would need a prettier scene than this one has.
