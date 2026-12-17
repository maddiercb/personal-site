# Forensics Powder Bench

A first-person flame-test bench simulator. Phaser 4 + TypeScript, mounted by
`src/pages/arcade/powder-bench.astro`.

`CLAUDE.md` is a symlink to this file. Edit `AGENTS.md`.

**[`SPEC.md`](SPEC.md) is the source of truth** for what the game does: the
layout, controls, objects, procedures, and consequences. If code and spec
disagree, ask which one is wrong rather than quietly picking one. If a design
decision changes, update the spec in the same change.

## Why this project exists

Maddie is building this to **learn Phaser** and to understand her game at the
code level, not just to ship it. That changes how to help:

- **By default, the interaction core is Maddie's to write.** That covers
  hover, hit zones, and the object state machines (Phase 3). For those,
  explain the Phaser APIs involved, point at the docs, review what she writes,
  and leave `TODO(maddie)` markers where her code goes. Don't write the
  implementation unless she asks for it outright. She asked for Phase 2
  (pick up, carry, set down) and Phase 3 (the state machines), so Claude
  writes those, each with a `PHASE-<n>.md` walkthrough. Ask before assuming
  the same for Phase 4 and later.
- Scaffolding, tooling, tests, asset loading, and boilerplate are fair game to
  write.
- When you do write game code, keep it readable for someone learning Phaser.
  Small files, plain names, no clever abstractions, and comments for any Phaser
  behavior that would surprise a newcomer.

## Phaser 4, not 3

The installed version is **Phaser 4** (`package.json`). Most tutorials and a
lot of model training data are Phaser 3. The core APIs used here (`Game`
config, `Scene` lifecycle, `add.*` factories, input events, tweens) carry over,
but rendering internals, some pipelines and FX, and a few removed APIs differ.
When an API is in doubt, check the installed types in
`node_modules/phaser/types/phaser.d.ts` or <https://docs.phaser.io>, not
memory.

## Layout of this folder

| File | What it is |
| --- | --- |
| `main.ts` | `startPowderBench(parent)`: the Phaser `Game` config. The only export the page uses |
| `layout.ts` | The fixed 1920×1080 coordinate space and the zone numbers from SPEC.md |
| `palette.ts` | The flat coloring-book colors as `0xRRGGBB` numbers, and the ink outline width |
| `art/` | Code-drawn placeholder art. `ink.ts` has the fill-then-outline helpers. `room.ts` is the static room, `fixtures.ts` is everything on and under the bench that doesn't move yet, and `beaker.ts` is shared by the playable and decorative beakers. Maddie's illustrations will replace these. `drawShapes.ts` draws art stored as data: JSON files in `art/shapes/`, each a set of named layers of shapes (poly, rect, roundRect, ellipse, line) plus named anchor points. The HCl bottle is the first object drawn this way; the plan is an in-game shape editor that writes these files |
| `debug/` | Testing shortcuts, local dev only. `shortcuts.ts` lists them, and `BenchScene.runShortcut()` does them. H turns them on and puts up a second sticky note by the sink that lists them; the keys only work while that note is up |
| `data/` | Plain data, no Phaser. `samples.ts` lists each box's powders, in box order: the Scioly set, and the mystery set (A–H), which reuses Scioly powders. `ph.ts` has the pH strip's color chart. `liquids.ts` has the liquids a well can hold (water, HCl). `notes.ts` lists the sticky notes on the wall; a note with content (from `BenchScene.noteContent()`) opens big when clicked |
| `scenes/` | One file per Phaser scene. `BenchScene` is the bench |
| `objects/` | One class per interactive object. Each is positioned at the middle of its base, so its x/y match a `Spot` |
| `assets/` | Images the game imports (just the placeholder cursor for now) |
| `PHASE-2.md` | Walkthrough of how pick up / carry / set down works |
| `reference/` | Design references (the layout sketch). Not shipped |

`model/` holds game state as plain TypeScript with no Phaser imports, so it
can be unit tested. Started with `FaucetModel`; Phase 3 fills in the rest.
Objects in `objects/` read their model and redraw to match. They never hold
the state themselves.

## Rules

- Everything is positioned in the fixed **1920×1080** space from `layout.ts`.
  Never read the window or canvas size. Phaser's `Scale.FIT` handles screens.
- No Phaser import outside this folder and the game page's `<script>`. That
  keeps Phaser out of every other page's bundle (see the root `AGENTS.md`).
- `prefers-reduced-motion` must be respected once anything animates
  (SPEC.md → Accessibility).
- Check changes in the browser pane (`preview_start` name `site`, then
  `/arcade/powder-bench`), and run `npm run check` from `extra-eclipse/`.
