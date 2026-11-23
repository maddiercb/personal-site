# Phase 2 — pick up, carry, set down

Your code goes in `scenes/BenchScene.ts`, at the four `TODO(maddie)` lines.
Everything else is already there:

- `objects/Beaker.ts`: a placeholder beaker drawn as a Container
- `layout.ts`: `SPOTS` (where things can sit) and `nearestSpot(x, y)`
- the custom cursor, and faint marks showing each spot

Run the site (`npm run dev` in `extra-eclipse/`, or ask Claude to start the
preview) and open <http://localhost:4321/arcade/powder-bench>. Phaser reloads
when you save.

**Done when:**

- [ ] Clicking the beaker on the shelf picks it up
- [ ] It follows the mouse smoothly
- [ ] Clicking anywhere sets it down on the nearest spot mark, with its base
      sitting on the mark
- [ ] Clicking the beaker *again* picks it up again, and the loop keeps working
- [ ] Clicking empty space while holding nothing does nothing
- [ ] `npm run check` shows no new errors

---

## 1. Make the beaker clickable

Phaser ignores the mouse on a game object until you call
**`setInteractive()`** on it. Interactive objects get a **hit area**: the shape
Phaser tests the pointer against.

Shapes like `Rectangle` work out their own hit area from their size. **A
Container doesn't have a size**, so you have to hand it a hit area:

```ts
someContainer.setInteractive(
  new Phaser.Geom.Rectangle(x, y, width, height), // the hit area
  Phaser.Geom.Rectangle.Contains,                 // how to test "inside"
);
```

The tricky part is that `x, y` is the **top-left corner of the hit area**,
measured from the container's own `(0, 0)`. Look at `Beaker.ts` to see where
`(0, 0)` is on the beaker, then work out where its top-left corner is.
`BEAKER_WIDTH` and `BEAKER_HEIGHT` are exported for you.

**Check it:** `this.input.enableDebug(this.beaker)` draws the hit area as an
outline. Delete that line once it lines up with the glass.

## 2. Pick it up

Interactive objects emit events. Listen on the object itself:

```ts
gameObject.on("pointerdown", (pointer, localX, localY, event) => { … });
```

Picking up mostly means remembering it: set `this.held`. Also raise the
beaker's **depth** (`setDepth(number)`) while it's carried, so it draws on top
of everything else. Higher depth draws later, so it ends up on top.

## 3. Carry it

Moving the mouse is a **scene-level** event, not an object event, because it
happens whether or not you're over anything:

```ts
this.input.on("pointermove", (pointer) => { … });
```

Use **`pointer.worldX` / `pointer.worldY`**. They're already in the game's
1920×1080 coordinates, however big the canvas is on screen, because Phaser
undoes the scaling for you.

Then `setPosition(x, y)` on whatever you're holding. Remember that the
beaker's position is the middle of its **base**. If you put the base exactly
on the pointer, the beaker floats above the cursor. Try it, then decide where
it should sit relative to the cursor.

## 4. Set it down — and the gotcha

Clicking empty space is also scene-level:

```ts
this.input.on("pointerdown", (pointer) => { … });
```

`nearestSpot(pointer.worldX, pointer.worldY)` gives you the spot. Move the
beaker there, put its depth back, and clear `this.held`.

**The gotcha:** a single click fires **both** the beaker's `pointerdown` (step
2) and the scene's `pointerdown` (this step), in that order. So the click that
picks the beaker up immediately sets it down again, and it looks like nothing
happened.

Ways out, from most to least Phaser-ish:

- The 4th argument of the object handler (`event`) has a
  **`stopPropagation()`**. What does it stop?
- Or check `this.held` in a way that tells "just picked up" apart from
  "already holding".

Try the bug first, so you see what it looks like. Then fix it.

---

## Asking Claude for help without having it write the code

- "Explain what `setInteractive` does with a Container's hit area" gets you a
  concept.
- "I'm on step 3, here's what happens: … why?" gets you debugging help.
- "Review my Phase 2 code against PHASE-2.md" gets you a review once it works.
  Or run `/code-review` on the branch.

The game folder's `AGENTS.md` tells Claude this code is yours. If it starts
writing the implementation anyway, tell it to stop.
