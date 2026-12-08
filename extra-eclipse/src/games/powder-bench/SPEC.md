# Forensics Powder Bench — spec (v1)

A first-person flame-test bench for the Arcade, inspired by the Science Olympiad
Forensics event. You burn small powder samples on wooden splints (sticks) and
watch the flame color. The procedure is the game: every step is realistic, and
a little more tedious than strictly necessary, on purpose.

Status: **draft, all open items answered (2026-11-22). Camera, depth scale,
and drop highlight decided, and the overflow and whoomph consequences
confirmed (2026-11-23).**

## Pillars

1. **The procedure is the content.** No shortcuts and no auto-steps. If a real
   person would have to set the beaker down to turn off the faucet, so does the
   player.
2. **Mistakes cost steps, never a mess.** Nothing spills, breaks, or ends up
   lost on the floor. Mistakes show up as fire, gas, or contaminated samples,
   and you fix them with more steps. The run never ends.
3. **Mundane options are a feature.** Where a real lab gives you a lazy way and
   a proper way, offer both. The proper way takes more steps and avoids a
   consequence.
4. **It looks like a finished coloring book.** Bold ink outlines, flat fills,
   small intentional details. Even the flame looks hand-drawn.
5. **Sandbox.** There's no score, no unknown to identify, and no ending. The
   reward is the flame.

## Frame & camera

- Fixed first-person view of one workbench. The camera never moves.
- **The camera looks down at the counter**, as in the sketch. The counter top
  is a deep surface: its back edge (against the wall) sits higher on screen
  than its front edge, so in the background it reads as a trapezoid rather
  than a strip. The wall, cabinets, and under-counter fronts face the camera
  straight on.
- **Slight depth scale.** Objects on the counter draw smaller the farther back
  they sit: 100% at the front edge, 85% at the back edge, scaled by where their
  base is between the two. This includes carried objects, which scale with the
  pointer's height. Above the back edge they stay at 85%, and below the front
  edge (shelves, drawer, trash) at 100%. Hit areas scale with the drawing.
- Logical resolution **1920×1080** (16:9). Phaser scales it to fit the page and
  letterboxes when the aspect ratio doesn't match.
- The background (cabinet undersides, wall, counter, under-counter fronts) is
  one static image. Everything you can interact with is a separate layer drawn
  on top of it.

## Layout

Source: Maddie's sketch, [`reference/layout-sketch.jpg`](reference/layout-sketch.jpg).

The view looks straight at a lab bench. From top to bottom: the underside of
the upper cabinets, the back wall, the counter top, and the front of the
under-counter storage.

```
┌────────────────────────────────────────────────────────────────────┐
│ ▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔ upper cabinet undersides (scenery) ▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔ │
│                                              valve ⊸               │
│        [splint box]                     burner ▲ ~~hose     faucet╮│
│                         ( work spot )                        [sink]│
│  (free counter)   [notebook]  [beaker spot]                        │
│ ══════════════════════════ counter front edge ════════════════════ │
│  ┌ shelf ──────────┐  ┌──── trash ────┐  ┌──── drawer ─────────┐   │
│  │ beakers         │  │               │  │ striker, scoop,     │   │
│  ├ shelf ──────────┤  │               │  │ plastic trays       │   │
│  │ [▤][▤] holder   │  │               │  └─────────────────────┘   │
└────────────────────────────────────────────────────────────────────┘
```

Rough zones in the 1920×1080 frame. These are starting numbers, and the
graybox (Phase 4) will tune them. Phase 4 also redraws the counter top as a
trapezoid for the looking-down camera, which moves the counter spots.

| Zone | x | y | Interactive? |
| --- | --- | --- | --- |
| Upper cabinet undersides | 0–1920 | 0–110 | no |
| Back wall | 0–1920 | 110–400 | only the gas valve, sticky notes, pH poster and dish towel |
| Counter top | 0–1920 | 400–720 | surface you set things on |
| Splint box | 330–620 | 330–520 | yes |
| Free counter space | 150–600 | 560–720 | surface you set things on |
| Notebook icon (top right, over the cabinets) | 1790–1880 | 14–100 | yes: opens the notebook |
| Work spot (open box goes here) | 1150–1450 | 520–660 | drop target (moved right of the burner 2026-12-06) |
| Beaker spot | 1000–1200 | 580–720 | drop target (moved right 2026-12-06, clear of the burner) |
| Bunsen burner | 900–1100 | 220–570 | yes (moved 2026-12-06: up a little, and left to just right of the HCl bottle, a bit further from it than the bottle is from the pH strips; the hose and valve moved with it) |
| Gas valve (on wall) | 1150–1290 | 188–400 | yes (moves with the burner, 2026-12-06: the valve, hose and burner are one unit) |
| Dish towel (on wall, behind the sink) | 1424–1544 | 168–346 | yes: uses it on what's in hand |
| Sink + faucet | 1560–1880 | 240–640 | yes |
| Shelves (two, stacked) | 0–620 | 750–1080 | yes |
| Powder box holder (lower shelf) | 60–560 | 920–1060 | yes |
| Trash can | 640–1180 | 750–1080 | drop target |
| Drawer | 1200–1920 | 750–1000 | yes |

Both powder boxes live in a **holder on the lower shelf**: a small rack with
two slots, one box per slot. You can pull either box straight out without
moving the other one. The upper shelf keeps the beakers.

## Player & cursor

The player is Maddie's recurring character: a small, round guy in a
dinosaur hoodie, hood up. The view is first-person, so you never see him in
v1, only his gloved hand as the cursor.

- **The cursor: a blue gloved hand** (2026-12-07). A cartoon open hand,
  palm toward you, all three fingers and the thumb out, in a heavy blue
  latex exam glove. Drawn as one outline, hand and cuff together (not
  separate shapes). Glossy royal blue, a few raised dots on the fingertips
  for the textured grip, and an extended cuff well past the wrist ending in
  a rolled bead (after a reference Maddie picked, 2026-12-07); the hotspot is the base of the middle finger, just above the palm (2026-12-07; it was the fingertip). Tipped 15° clockwise, at 48×68 px (2026-12-07; browsers ignore cursor images over 128 px). It shows
  only while your hand is empty. While anything is in hand the cursor is
  hidden and the object itself is the pointer, so the cursor never covers
  it. Instead, whatever's in hand glows blue around its outline, the
  glove's color a shade lighter (2026-12-07): that's what says it's in your
  hand and not just floating. The glow goes when it's set down. (It needs
  WebGL; with the Canvas fallback there's no glow.) It's back while a splint stands in a well, since the
  splint stops following the pointer then.
- **Aiming by the working end.** In a close-up (a sample box, the spot
  plate, the towel), what touches a well is the end of the splint, the
  scoop's bowl, the pipette's or dropper's tip, or the strip's pad, never
  the pointer. A tip over the close-up counts even with the pointer off it.
  The pipette fills from the beaker by its tip, too.
- **Splints, scoops, the pipette and pH strips are held tilted** (2026-12-06), at about 45°: working
  end down and to the left, handle up and to the right, like a pencil. The
  pointer is on the stick a little above the working end (just past a
  splint's dipped part, just past the scoop's bowl or the strip's pad, or
  partway up the pipette's stem), on the bench and in
  close-ups alike. Set down, they lie flat again. A pH strip held up to
  the open pH poster still stands upright instead. This keeps it clear which
  end does the work and which well it's in.
- **Later:** a few cursor states (pinch, grab).

## Controls

- **Click** an object to pick it up. It follows the pointer.
- **Click** anywhere while carrying something to set it down. It lands on the
  counter at the nearest open spot (or in a shelf or holder slot when you click
  one). **Nothing falls on the floor**, with one exception:
  - **A splint can be dropped on the floor.** Click anywhere below the counter
    edge that isn't the trash. The splint is gone, and that's fine. It's the
    lazy alternative to the trash can.
- **While you carry something, the spot it would land on lights up.** So you
  always know where a click will put it. (For a splint over the floor area,
  nothing lights up.)
- **Click** an object while carrying something to use the carried thing on it
  (a splint on a jar = dip, a scoop on a tray = pour, a striker on the burner =
  strike).
- **Click** a fixture (faucet, drawer, gas valve, box lid, jar cap) with nothing
  in hand to operate it.
- **Press and hold** on the beaker's water while carrying a splint to soak it.
  This is the only press-and-hold action. A small progress ring on the cursor
  shows how long is left.
- **One thing at a time.** You can carry only one object. Most of the tedium
  comes from this.
- Holding a splint **in the flame** means hovering it in the flame zone. You
  don't click.

## Objects

| Object | Where it starts | States | Notes |
| --- | --- | --- | --- |
| Beaker (playable) | upper shelf | position, water level 0–100% | Overflows into the sink if it stays under a running faucet |
| Other beakers | upper shelf | — | Scenery for v1 |
| Faucet | sink | off / on | Fills whatever is under it. Into the sink if nothing is there |
| Sink | right of burner | holding a burning splint? | Drop target for the beaker. Where you rinse the scoop. The only place a burning splint can go |
| Splint box | counter, back-left | — | Endless supply of dry splints. Take one at a time |
| Splint | in the splint box | dry / damp / soaked; clean / coated(sample); unlit / burning / smoking / out; charred % | The main thing you carry. Held tilted (Player & cursor). In a close-up, a click goes by the very end of its tip: in the open box, the powder whose well the end is in; in the spot plate, the well the end is in. With the end on the plate or tray but not in a well, the click does nothing. Off them, it closes the close-up, unless the pointer is still on them |
| Drawer | under counter, right | closed / open | Holds the striker, two stacked spot plates, a box of scoops, and the pipette. Opens and closes on click |
| Flint striker | drawer | position | Strike = click on the burner barrel. Doesn't always catch |
| Metal scoop | box of scoops in the drawer | clean / loaded(sample) / dirty(sample) | Updated 2026-12-04: a small steel lab scoop. The scoops lie flat in an open box at the back right of the drawer, behind the pipette. With nothing in hand, clicking the box in the open drawer takes one; it never runs out. With a scoop in hand, clicking with its bowl over a powder's well in an open sample box heaps that powder in its bowl (by the bowl, not the pointer, since 2026-12-06; held tilted, see Player & cursor). A scoop holds one powder: clicking a different one does nothing. It can be set down, and put in the dish tub. In the spot plate close-up, clicking with a loaded scoop's bowl over a well tips the powder in (2026-12-04). Into an empty or dry well it sits as a dry heap, for the HCl fizz test. Into a well with liquid, it dissolves or floats, as if stirred in. A little of each powder it tips out stays on the scoop as visible specks; wiping it on the dish towel knocks them off (2026-12-06). Tipping a powder with a scoop that has traces of a different one cross-contaminates the well. Traces of the same powder don't. A contaminated dry heap shows a few dark specks; a contaminated liquid well loses its glint, as with splints. Dropping liquid on a dry heap dissolves or floats it. A splint or pH strip needs a well with liquid in it |
| Plastic trays (stack) | drawer | — | Take one at a time. A tray holds a pinch of one sample |
| Spot plate ×2 | drawer, stacked | position, what's in each of its 12 wells | Added 2026-12-01; a second one 2026-12-03, so one can hold pH and dissolving tests and the other the HCl fizz test. The two are identical, and nothing labels them. Clicking the stack takes the top one. A white plate with 2×6 shallow wells, for pH and other small tests. Picked up from the drawer or shelf. On the counter, clicking it opens a close-up instead. In the close-up, a filled pipette drops its liquid into the well under its tip, and clicking the rim with nothing in hand picks the plate up. With a splint in hand, clicking a well that has liquid in it stands the splint upright in that well. Holding the button down stirs it in a circle until you let go. Clicking elsewhere on the plate, or closing it, lifts the splint back out. Stirring for about a second washes any powder on the splint into the well. Soluble powders dissolve, turning the water a clearer, paler blue. Insoluble ones (calcium sulfate, calcium carbonate, cornstarch) cloud it and float as visible grains. The splint stays wet but turns murky, with residue: "dirty-wet". Stirring a dirty splint in a different well cross-contaminates it: its color doesn't change, but the fresh-water glint goes away. A splint doesn't contaminate a well with that same well's residue. Fresh water (nothing stirred in) shows a glint. Stirring changes things gradually over the mix time |
| pH strip box | counter, right of the splint box | — | Added 2026-12-03: endless supply of pH test strips. With nothing in hand, clicking it puts a fresh strip in hand |
| pH poster | wall, above the pH strip box | — | Added 2026-12-03: a pH color chart, 0 to 14. Clicking it opens it big over the bench, whatever's in hand. With a pH strip in hand, the strip turns upright and scales up to match the swatches, pad at the top and held by its bottom end at the pointer, so you can hold it up against the chart without covering the pad. Closing the poster puts the strip back to normal |
| pH strip | in the pH strip box | unused / developing / developed(pH) | Added 2026-12-03: a white strip with an indicator pad on one end. In the spot plate close-up, clicking with the pad over a well that has liquid in it stands the strip in that well. It reads the well's pH, and the pad turns that pH's color over about a second. Clicking a developed strip with nothing in hand picks it up; it keeps its color. One use: a used strip won't go in another well, and a well holds one strip. Goes in the trash or on the floor like a splint. Plain water reads 7. A well with powders reads the average of their pH values (`data/samples.ts`); cross-contamination doesn't change it |
| Pipette | drawer | position, contents | Added 2026-12-01: a plastic transfer pipette (bulb and stem). Held tilted (Player & cursor, 2026-12-06). It holds four wells' worth (2026-12-06; it used to never run out). Clicking with its tip in the beaker's water fills it to four, however much was left; the pointer can be off the beaker, since it's up the stem. In the spot plate close-up a drop goes in the well its tip is in, even with the pointer off the plate or the close-up, and uses one. The liquid sits at the tip end of the stem: full, the whole stem plus a little in the bulb; each drop drains a quarter of the stem. Empty, a drop does nothing until it's refilled |
| HCl bottle | counter, just right of the pH strip box | dropper in / out | Added 2026-12-04: a brown glass dropper bottle of dilute hydrochloric acid, labeled "HCl". While its dropper is in, the dropper's cap and red bulb show on top; while it's out, the neck is open. With nothing in hand, clicking it takes the dropper out, full. With the dropper in hand, clicking it puts the dropper back |
| HCl dropper | HCl bottle | full / half / empty | Added 2026-12-04: a glass dropper with a red rubber bulb, held upright, tip down, by the glass a little above the tip. Its tube shows the acid in a clear yellow (2026-12-04, was a faint yellow too pale to see). Real HCl is colorless or yellowish; the color is there so it shows in the glass and an acid well can be told from water. It holds enough for two wells: in the spot plate close-up, clicking while its tip is inside a well's circle squeezes one well's worth in, and the tube goes from full to half full to empty. Empty, it does nothing. It goes by the tip, not the pointer, so a back-row well works even with the pointer above the plate; with the tip between wells the click does nothing. Into an empty well it starts that well with HCl; on a dry heap it wets the powder, which dissolves or floats as with water; into a water well it turns it to acid. Carbonates fizz (Chemistry → Acid test). It can't be set down anywhere: it only goes back in its bottle, which fills it again |
| Tray | counter once placed | empty / holding(sample, contaminated?) | One use, then trash |
| Bunsen burner | counter, already hooked up | unlit / lit | Hose runs to the gas valve on the wall. No setup step |
| Gas valve | wall, right of burner | level **off / 1 / 2 / 3**, direction up / down | See "Gas valve" below |
| Powder box holder | lower shelf | slot 1 / slot 2: empty or holding a box | Either box fits either slot. Fixed in place, can't be picked up |
| Sample box ×2 | holder, one per slot | closed / open, position | Mystery set (left, red) and Scioly set (right, blue). Updated 2026-12-06: the left box was the Colors box; it's now the mystery box of unknowns to identify (Chemistry → Mystery set). Clicking either opens its close-up of wells. The Scioly wells are numbered 1–15, the mystery wells lettered A–H in 2 rows of 4. With hints on, hovering a well names the powder, in either box. The target (not built): open the lid to reach the jars. An open box won't slide into the holder, so you have to close the lid first |
| Sample jar ×n | in its box | in box / out, capped / uncapped, contaminated? | A labeled jar of powder. Leaving it uncapped does nothing |
| Notebook | an icon in the top-right corner (since 2026-12-02; no longer on the counter) | open / closed, page | Clicking the icon opens the notebook over the bench, at the page it was last left on. Updated 2026-12-06: two pages. A bottom corner of the page is folded over wherever there's a page to turn to; clicking it turns the page (bottom right forward, bottom left back). Page 1 is your notes (Notebook notes below); page 2 lists the Scioly powders for reference (swapped 2026-12-07; the notes page used to be second). Notes last until the game restarts (R) |
| Dish towel | wall behind the sink, left of the sticky notes | — | Added 2026-12-06: a striped cotton dish towel hung by its middle on a hook, so its top comes to a point at the hook and slopes down to the sides; a gap from the sticky notes. It never comes off the hook. Clicking it with something in hand uses the towel on that thing; clicking doesn't set it down. With a scoop that has leftover specks on it (from tipping powder out) and nothing heaped in it, the click opens the towel big (2026-12-06). There, holding the button down and dragging the scoop so its bowl rubs along the cloth knocks the specks off gradually: about four strokes across the towel gets it all. They come off one at a time and land on the towel where the bowl is. Once the last one is gone the scoop is clean: it no longer cross-contaminates. Until then it still does, however few specks are left. The specks on the towel are gone once the close-up closes. A scoop with powder in it, or with no specks, does nothing ("tip the powder out first", "already clean"). For anything else in hand the towel does nothing yet |
| Trash can | under counter, center | — | Takes used splints (not burning ones), pH strips, and trays |
| Dish tub | under counter, beside the trash can | — | Added 2026-12-03: takes used scoops. Nothing else goes in: a splint or strip let go over it gets set down on a spot instead |

### Notebook notes

Added 2026-12-06. Page 1 of the notebook (page 2 until 2026-12-07) is a
table titled "Mystery powders": one row per mystery powder (A–H), one column
per test, and a last column for your answer. A heavier rule separates the
answer column from the tests.

| Column | Choices |
| --- | --- |
| Flame | no color, yellow, crimson, lilac, orange-red, green, each with a dot of that color |
| pH | 0 to 14, as the pH chart's color chips |
| In water | dissolves, cloudy |
| In HCl | fizzes, no fizz |
| It's… | any of the 15 Scioly powders |

You don't type. Clicking a cell opens a little card of that column's
choices under it (above it, for rows near the bottom); clicking a choice
writes it in the cell. A cell with something written in it also offers
"erase". Clicking anywhere else on the page puts the card away; if that
click was on another cell, its card opens instead. The cell under the
pointer is shaded, so it's clear what a click will do.

Picking from fixed choices keeps notes quick and legible, and matches what
the tests can actually show. The choices are the same words the game uses
for what you see, so a note never has to translate.

**Checking answers** (2026-12-07). A "Check answers" button sits above the
answer column. Clicking it checks every answer that's filled in (blank ones
are skipped; the test columns are never checked):

- **Right:** the cell turns a translucent green and the answer is locked
  in. Clicking it does nothing from then on.
- **Wrong:** the cell turns a translucent red. The red goes as soon as you
  click that cell again (which opens its card as usual), whether or not you
  change the answer. Check again to see if the new one is right.

There's no limit on checks and no score yet.

### Gas valve

Each click moves the valve **one notch in its current direction**. It turns up
from off to 3, then back down to off, then up again:

```
off → 1 → 2 → 3 → 2 → 1 → off → 1 → …
```

So the valve remembers which way it's turning. If you light the burner (off → 1)
and then set a good flame (→ 2), shutting it off takes four clicks, and the
first one passes through a roaring 3. The valve art should show its direction
(an arrow or the angle of the handle), and the hover label says it too: "Gas
valve — 2, turning up."

The handle points right (across the pipe) at off and swings 30° up per
notch, to straight up at 3 (2026-12-06; it used to swing down).

| Level | Flame | Sample colors |
| --- | --- | --- |
| off | none (gas stops) | — |
| 1 | small, lazy, yellow-tipped, can sputter out | weak, washed out |
| 2 | steady blue with an inner cone (**the right one**) | true |
| 3 | tall, roaring, lifts off the barrel | brief, hard to read. Sets splints on fire |

The air collar is drawn on the burner but doesn't do anything in v1. The three
gas levels carry the "get the flame right" step instead. That isn't how a real
burner works (in real life the collar controls blue vs. yellow), but it's one
control instead of two.

## Procedures

These are the step lists. Each line is one player action. They also become the
state machines in Phase 3.

### A. Fill the soak beaker
1. Take the beaker from the shelf.
2. Set it in the sink, under the faucet.
3. Turn the faucet on. It fills over a few seconds.
4. Turn the faucet off. *Forget, and it overflows into the sink.*
5. Pick up the beaker and set it on the beaker spot.

### B. Soak a splint

> **Interim build (2026-12-01).** Holding a splint and *clicking* a beaker
> with any water in it wets the splint at once. Its left end turns blue. The
> press-and-hold and the dry / damp / soaked stages below are still the
> target.
1. Take a splint from the splint box.
2. Press and hold on the water in the beaker for **about 3 seconds**. Let go
   early and the splint is only damp.

You soak each splint right before you use it. Splints don't sit in the beaker.

### C. Light the burner

> **Interim build (2026-12-01).** The striker is held by its middle, tilted
> 35° so it lines up with the burner. Clicking with its cup over the burner's
> mouth always sparks. Whether it lights depends on the gas level: never at
> 1, 30% of strikes at 2, 65% at 3. Otherwise you strike again. Once lit, the
> flame follows the "Gas levels" table, including at 1 if you turn it down,
> and turning the gas off puts it out. The gas-buildup whoomph is still to
> come.
> The gas valve can be turned with the striker in hand, an exception to the
> one-thing-at-a-time rule. (This replaces staging the striker on the counter
> in steps 1–4 below.)
1. Open the drawer and take the striker. Set it on the counter next to the
   burner.
2. Close the drawer. *Leave it open, and see Consequences.*
3. Turn the gas valve to 1. *Gas is now flowing and nothing is lit. The clock
   is running.*
4. Pick up the striker and hold it over the burner barrel.
5. Strike. Each strike has some chance to catch. Sparks every time, flame
   sometimes.
6. Set the striker down (or put it back in the drawer).
7. Click the valve once more, to 2, for a good flame.

This is the one-thing-at-a-time rule at its most annoying, and it's realistic:
you can't hold a striker and turn a valve at the same time. So you stage the
striker first. If you turn on the gas before you have the striker, the gas
builds up while you go dig in the drawer.

### D. Prepare a sample — two ways
> **Interim build (2026-12-01).** Clicking the Scioly box in its holder opens a
> close-up of the box from above: a 3×5 tray of round wells, one powder per
> well, in the Scioly-set order below. Clicking a well logs its name to the
> console. Clicking outside the box, or pressing Esc, closes it. The steps
> below (pulling the box out onto the work spot, jars with caps) are still
> the target. Wells may replace jars; that's undecided. The mystery box
> (2026-12-06) opens the same way, with its 8 unknowns lettered A–H.
> You can open the box while holding something. It stays in hand, drawn at
> 2× to match the close-up, and isn't set down until the box is closed.

Common start:
1. Pull either powder box out of the holder and set it on the work spot.
2. Open the lid.
3. Take a jar out and set it down. Uncap it.

**D1. Direct dip (the lazy way)**
4. Soak a splint (B).
5. Dip it in the jar. The tip is now coated.

**D2. Scoop and tray (the proper way)**
4. Open the drawer. Take a tray and set it on the counter.
5. Take the scoop. Click the jar to scoop, then click the tray to pour.
6. Set the scoop down. It's now dirty with that sample.
7. Soak a splint (B) and dip it in the tray.

The tray way takes more steps, but it keeps the jar clean (see Consequences).

### E. Burn it

> **Interim build (2026-12-01).** While a coated splint's tip is in the
> flame, the flame takes the powder's color, from `flame` in
> `data/samples.ts`: yellow (sodium), crimson (lithium), lilac (potassium),
> orange-red (calcium), green (boric acid). Powders with no flame color leave it unchanged. A
> splint with several colored powders flickers between them. The color lasts
> as long as the tip is in the flame. Fading as the powder burns off, and the
> splint charring or catching fire, are still to come.
1. Hover the coated tip at the edge of the flame. The flame shows the sample's
   color for a few seconds, then fades back to normal as the powder burns off.
   The splint chars.
2. Get rid of the splint: the trash, or drop it on the floor. Trash the tray
   too, if you used one.
3. Optional cleanup: recap the jar and put it back in its box. Close the box
   and slide it into an empty slot in the holder. Rinse the scoop under the
   running faucet.

### F. Shut down
1. Click the gas valve down to off. The flame goes out.
2. Everything else back where it was, if you feel like it.

The sandbox never ends. There's no "done" state.

## Splints on fire

A splint in the flame **catches fire** if any of these happen:

- **Too deep.** The tip goes into the core of the flame instead of staying at
  its edge. The flame zone has an outer band (good for reading colors) and a
  hot core near the barrel.
- **Flame too big.** The gas is at 3.
- **Held too long.** It stays in the flame past a time limit. Dry or damp
  splints hit the limit sooner than soaked ones.

A burning splint:

- **Can't go in the trash or on the floor.** Clicking there does nothing.
- **Can go in the sink.** It sits there smoking. Nothing bad happens; it
  just smokes until you turn on the water.
- **Turning on the faucet puts it out.** After that it's an ordinary used
  splint you can trash or drop on the floor.

## Consequences

| Mistake | What happens | How you fix it |
| --- | --- | --- |
| Faucet left on with the beaker under it | Beaker overflows into the sink | Turn it off |
| Faucet left on, nothing under it | Running water (animated stream) | Turn it off |
| Gas on, unlit, for a while | Gas buildup. Striking after a long buildup gives a big **whoomph** flash | Light it sooner, or turn the gas off and wait |
| Splint catches fire | See "Splints on fire" | Put it in the sink and turn on the water |
| Gas at 1 or 3 | Sample colors are washed out (1) or flash by too fast to read (3), and 3 sets splints on fire | Set it to 2 |
| Reusing a splint | It's still coated in the last sample, so the colors mix | Use a fresh one |
| **Double-dipping a used splint in a jar** (D1) | That jar is **contaminated for the rest of the session**. Every future test from it shows both colors | Nothing. This is why trays exist |
| Scooping with a dirty scoop (D2) | The tray gets both samples | Rinse the scoop at the sink first |
| Drawer left open | The open drawer sticks out over the trash can, so you can't drop things in | Close the drawer |

## Chemistry

Flame colors are approximate. They come from the metal cation, which is why all
the sodium salts look alike. That's one reason the Scioly set is fun: half the
jars look the same in the flame.

### Mystery set
Added 2026-12-06, replacing the Colorful set (lithium, sodium, potassium,
calcium, strontium, barium and copper chlorides), which is dropped. Eight
unknowns, labeled A–H. Each is one of the Scioly powders and behaves
exactly like it in every test; nothing on the box says which. Picked by
hand for now, as a spread that takes more than one test to tell apart:

| Well | Powder |
| --- | --- |
| A | Sodium carbonate |
| B | Calcium sulfate |
| C | Lithium chloride |
| D | Sucrose |
| E | Calcium carbonate |
| F | Boric acid |
| G | Sodium chloride |
| H | Sodium hydrogen carbonate |

You record what you find, and your answer, in the notebook, and can check your answers there (Objects → Notebook notes). Not yet: a score, or a new set each game.

### Scioly set
All 15, confirmed by Maddie.

| Sample | Flame |
| --- | --- |
| Sodium acetate | yellow-orange |
| Sodium chloride | yellow-orange |
| Sodium hydrogen carbonate | yellow-orange |
| Sodium carbonate | yellow-orange |
| Lithium chloride | crimson |
| Potassium chloride | lilac |
| Calcium nitrate | orange-red |
| Calcium sulfate | orange-red, weak |
| Calcium carbonate | orange-red, weak |
| Cornstarch | no color. Sparks and chars |
| Glucose | no color. Melts, bubbles, chars, smells like caramel |
| Sucrose | no color. Melts, bubbles, chars, smells like caramel |
| Magnesium sulfate | no color |
| Boric acid | green |
| Ammonium chloride | no color |

### Acid test (HCl)
Added 2026-12-05. Only the three carbonates react with dilute HCl in a way
you can see: they fizz (carbon dioxide). Order doesn't matter: acid onto
the powder, or powder (scoop or stirred-in splint) into acid, both fizz.

| Sample | With HCl |
| --- | --- |
| Sodium hydrogen carbonate | strongest, fast fizz, over in about 2½ s |
| Sodium carbonate | strong fizz, about 3½ s |
| Calcium carbonate | gentler, steadier fizz, about 6 s. Its cloudy grains fizz away and the well clears: the calcium chloride it makes dissolves |
| Everything else | nothing visible. Calcium sulfate and cornstarch stay cloudy. Sodium acetate would smell of vinegar, which the game can't show |

- **Dry heap is the clearest.** Acid on a dry heap, or powder into acid,
  fizzes at full strength. Acid into a well where the carbonate was
  already sitting in water fizzes weaker (40%) and a little shorter: it's
  diluted. So the dry plate gives the cleanest result.
- **Water and acid.** Acid into a water well turns it to acid; water into
  an acid well only dilutes it, still acid. Neither reacts on its own.
- **Used up.** A carbonate that fizzed is used up: it's a dissolved salt
  now, and more acid does nothing. Each well gets one result. (More of a
  carbonate added to the acid fizzes again: there's acid to spare.)
- **No lasting sign.** Bubbles appear, swell, and pop for the fizz's
  length, busier for a stronger fizz and dying down toward the end, on
  both the close-up and the small plate on the bench. Afterward the well
  looks calm: the fizz has to be watched as it happens.
- **pH.** Any well with acid in it reads about pH 1: the acid swamps
  everything else, even after a carbonate fizzes.
- **Later:** a dirty scoop or splint carrying a trace of carbonate into
  an acid well could give a faint false-positive fizz. Needs contamination
  to remember what the trace was.

### Realism rules worth keeping
- **Sodium contaminates everything.** A trace of yellow at the start of most
  flames is realistic. Potassium's lilac is easy to miss next to it.
- **Wood adds its own orange.** That's why splints get soaked, and why a
  burning splint muddies the reading.

## Art direction

- Bold, even-weight ink outlines and flat fills, with at most one shadow tone
  per color. No gradients except, maybe, inside the flame.
- Small intentional details: a chipped beaker rim, a sharpie label on each jar,
  "STIX" written on the splint box, a doodled-on notebook cover.
- The flame is drawn in the same outline style (an inked flame shape, flat
  color bands), animated by swapping and warping shapes rather than with a
  particle system. A sample changes the fill colors and the flicker.
- Prototype art is Phaser shapes with thick strokes, so the graybox already
  reads as "ink."
- **Site tie-in:** the site's salmon `#f58f7c` is the border around the game
  frame on the page. Inside the bench it only appears where it fits naturally
  (a label, a sticky note), never as a main color.

## Accessibility

- Every object has a hover label (name + state: "Gas valve — 2, turning up").
- A **lab notes** readout describes the current flame in words ("persistent
  crimson red"). That way color isn't the only signal, and it suits the
  forensics feel.
- `prefers-reduced-motion` slows the flame flicker and removes screen flashes
  (the whoomph becomes a still frame). An HCl fizz shows a still scatter
  of bubbles that thins out as it dies down, instead of moving ones.

## Out of scope for v1

- Scoring (the mystery set, notebook notes and answer checking are in; nothing keeps score yet)
- Setting up the burner (hose, placement). It starts ready
- Seeing the player character, or a character-themed cursor
- Safety gear (goggles, gloves)
- Spills, breakage, or anything landing on the floor (except splints)
- Keyboard controls (later)
- Sound (later)
- Other forensics tests (solubility, iodine, vinegar, chromatography). pH is in, as of 2026-12-03
- A moving camera, multiple benches, mobile/touch tuning beyond "it scales"
