# Phase 2 — pick up, carry, set down

How the beaker interaction works, step by step. The code is all in
`scenes/BenchScene.ts`. Supporting pieces:

- `objects/Beaker.ts`: the placeholder beaker, drawn as a Container
- `layout.ts`: `SPOTS` (where things can sit) and `nearestSpot(x, y)`
- `assets/cursor.svg`: the placeholder cursor

Since this was written, the code has been generalized so splints can be
carried too. Each object's hit area now lives in its own class
(`objects/Beaker.ts`, `objects/Splint.ts`), the pick-up click is wired by
`makeCarryable()`, and `holdOffset` on each object replaces the hard-coded
half-beaker shift. The beaker also scales with depth and the landing
spot glows while you carry it (`depthScale()` in `layout.ts`, and `rest()` and
`highlight()` in the scene).

Try it at <http://localhost:4321/arcade/powder-bench> (`npm run dev` in
`extra-eclipse/`, or ask Claude to start the preview).

---

## 1. Making the beaker clickable

Phaser ignores the mouse on a game object until you call
**`setInteractive()`** on it. Interactive objects get a **hit area**: the shape
Phaser tests the pointer against.

Shapes like `Rectangle` work out their own hit area from their size. **A
Container doesn't have a size**, so the scene hands it one:

```ts
this.beaker.setInteractive(
  new Phaser.Geom.Rectangle(-BEAKER_WIDTH / 2, -BEAKER_HEIGHT, BEAKER_WIDTH, BEAKER_HEIGHT),
  Phaser.Geom.Rectangle.Contains,
);
```

The rectangle's `x, y` is its **top-left corner**, measured from the
container's own `(0, 0)`. `Beaker.ts` puts `(0, 0)` at the middle of the base,
so the top-left corner is half a width to the left and a full height up.

**To see a hit area:** `this.input.enableDebug(this.beaker)` draws it as an
outline. It's useful whenever a click lands somewhere unexpected.

## 2. Picking it up

Interactive objects emit events, and the scene listens on the beaker itself:

```ts
this.beaker.on("pointerdown", (pointer, localX, localY, event) => { … });
```

Picking up mostly means remembering it: `pickUp()` sets `this.held`. It also
raises the beaker's **depth** (`setDepth`). Higher depth draws later, so the
carried beaker draws on top of everything else.

## 3. Carrying it

Moving the mouse is a **scene-level** event, not an object event, because it
happens whether or not you're over anything:

```ts
this.input.on("pointermove", (pointer) => this.carry(pointer));
```

**`pointer.worldX` / `pointer.worldY`** are already in the game's 1920×1080
coordinates, however big the canvas is on screen, because Phaser undoes the
scaling. `carry()` adds half a beaker height to y. The beaker's position is its
base, so without the shift it would float above the cursor instead of being
held by the middle.

## 4. Setting it down, and the gotcha

Clicking empty space is also scene-level:

```ts
this.input.on("pointerdown", (pointer) => { if (this.held) this.setDown(pointer); });
```

`setDown()` asks `nearestSpot()` where to go, moves the beaker there, puts its
depth back, and clears `this.held`.

**The gotcha:** a single click fires **both** the beaker's `pointerdown` and
the scene's `pointerdown`, in that order. Without a fix, the click that picks
the beaker up would reach the scene handler a moment later and set it straight
back down, and it would look like nothing happened.

The fix is the 4th argument of the beaker's handler. Calling
**`event.stopPropagation()`** stops that click from reaching the scene-level
listener. When the beaker is *already* held, its handler returns early without
stopping anything, so that click falls through to the scene and sets it down.

---

## Things to try, to learn by poking

- Delete the `event.stopPropagation()` line and watch the bug happen.
- Change `+ BEAKER_HEIGHT / 2` in `carry()` to `0`, or to `BEAKER_HEIGHT`.
- Add a spot to `SPOTS` in `layout.ts`. The beaker can land there, and the
  glow shows up there, with no other changes.
- Add `this.input.enableDebug(this.beaker)` at the end of `create()`.
