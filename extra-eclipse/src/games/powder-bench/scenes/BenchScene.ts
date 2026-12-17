import Phaser from "phaser";
import { drawFixtures } from "../art/fixtures";
import { drawRoom } from "../art/room";
import cursorUrl from "../assets/cursor.svg?url";
import { HCL, WATER } from "../data/liquids";
import { WALL_NOTES, type NoteContent, type WallNote } from "../data/notes";
import { PANEL_KEY, SHORTCUTS, shortcutsNote } from "../debug/shortcuts";
import {
  MYSTERY_LABELS,
  MYSTERY_SAMPLES,
  SCIOLY_SAMPLES,
  type Sample,
} from "../data/samples";
import {
  COUNTER_LIP_BOTTOM,
  BURNER,
  PH_BOX,
  HCL_BOTTLE,
  PH_POSTER,
  DRAWER_INSIDE,
  DISH_BIN,
  SCOOP_BOX,
  burnerTop,
  GAME_HEIGHT,
  GAME_WIDTH,
  SCIOLY_BOX,
  MYSTERY_BOX,
  SPLINT_BOX,
  SPOTS,
  TRASH_BAY,
  depthScale,
  inside,
  isCounterSpot,
  isDrawerSpot,
  nearestSpot,
  type Spot,
} from "../layout";
import { BeakerModel } from "../model/BeakerModel";
import {
  PLATE_COLUMNS,
  PLATE_ROWS,
  sameWell,
  type Fizz,
  wellOf,
  wellPH,
  type Well,
} from "../model/WellPlateModel";
import { BurnerModel } from "../model/BurnerModel";
import { DrawerModel } from "../model/DrawerModel";
import { FaucetModel } from "../model/FaucetModel";
import { GasValveModel } from "../model/GasValveModel";
import { NotebookModel } from "../model/NotebookModel";
import { Beaker } from "../objects/Beaker";
import { Drawer } from "../objects/Drawer";
import { Dropper } from "../objects/Dropper";
import { Faucet } from "../objects/Faucet";
import { Flame } from "../objects/Flame";
import { GasValve } from "../objects/GasValve";
import { HclBottle } from "../objects/HclBottle";
import { SampleTray } from "../objects/SampleTray";
import { NoteCloseUp } from "../objects/NoteCloseUp";
import { NotebookIcon } from "../objects/NotebookIcon";
import { Notebook } from "../objects/Notebook";
import { PhPoster } from "../objects/PhPoster";
import { PhStrip } from "../objects/PhStrip";
import { Pipette } from "../objects/Pipette";
import { PlateCloseUp } from "../objects/PlateCloseUp";
import { Scoop } from "../objects/Scoop";
import { Splint } from "../objects/Splint";
import { StickyNote } from "../objects/StickyNote";
import { Rag } from "../objects/Rag";
import { TowelCloseUp } from "../objects/TowelCloseUp";
import { specksLeft } from "../art/scoop";
import { Tooltip } from "../objects/Tooltip";
import { Striker } from "../objects/Striker";
import { WellPlate } from "../objects/WellPlate";
import { BOX_MYSTERY, BOX_SCIOLY, HIGHLIGHT, INK } from "../palette";

// Draw order. Objects resting on the bench use their base y as their depth,
// so whatever sits nearer the front draws over whatever sits behind it.
const BENCH_DEPTH = 0;
const SPOT_HIGHLIGHT_DEPTH = 1;
const TRAY_DEPTH = 20_000;
// Above the open box too, so you can hold something over its wells.
const CARRIED_DEPTH = 30_000;
// Game UI, like the notebook icon, sits above everything.
const UI_DEPTH = 40_000;
// Hover labels sit above what's in hand, so a held splint can't cover them.
const TOOLTIP_DEPTH = 35_000;

// Stirring a splint in a well: the tip circles the well's middle, and the
// stick leans along with it.
const STIR_TURNS_PER_SECOND = 0.8;
const STIR_RADIUS_X = 14;
const STIR_RADIUS_Y = 6; // flatter: the circle is seen at an angle
const STIR_LEAN_DEGREES = 10;
const UPRIGHT = -90; // the splint's angle standing in a well, tip down
// How long you have to stir before powder on the tip washes into the well.
const STIR_SECONDS_TO_MIX = 0.8;

// The glow around whatever's in hand: the glove's blue, a little lighter.
const HELD_GLOW = 0x5a9cff;

// How far the scoop's bowl has to rub along the towel, in all, to wipe all
// its leftover specks off: a few strokes back and forth.
const WIPE_DISTANCE = 1800;

// The open box is a close-up, so whatever you're holding is drawn bigger to
// match. Roughly to scale with the wells, but not so big it fills the screen.
const TRAY_ZOOM = 2;

// A pH strip held up to the open poster: turned upright, pad at the top and
// held by its bottom end at the pointer, big enough to match the poster's
// swatches.
const POSTER_ZOOM = 2.5;
const HELD_UP_ANGLE = 90;

// A carbonate that was already sitting in water when the acid reached it
// fizzes this much less hard, and a little less long: it's diluted.
const WEAK_FIZZ = 0.4;
const WEAK_FIZZ_TIME = 0.75;

// How long a pH strip's color takes to come in once it's in a well.
const PH_DEVELOP_MS = 1200;

// How long an empty beaker takes to fill under the running faucet.
const FILL_MS = 4000;

// A well fizzing right now: how hard and for how long, and how far along.
type Fizzing = {
  plate: WellPlate;
  cell: number;
  strength: number;
  seconds: number;
  elapsed: number;
  fading: Sample[];
};

// Anything you can pick up and carry.
type Carryable =
  | Beaker
  | Splint
  | Striker
  | WellPlate
  | Pipette
  | PhStrip
  | Scoop
  | Dropper;

// The thin things held tilted, like a pencil, that work a well with one
// end: in close-ups they aim by that end, not the pointer.
function isTool(thing: Carryable | null): thing is Splint | Scoop | Pipette | PhStrip {
  return (
    thing instanceof Splint ||
    thing instanceof Scoop ||
    thing instanceof Pipette ||
    thing instanceof PhStrip
  );
}

// A well's contents in words, for the console.
function describeWell(well: Well | null) {
  if (!well) return "empty";
  const parts = [well.liquid?.name ?? "dry"];
  if (well.powder.length) {
    parts.push(`powder: ${well.powder.map((p) => p.name).join(", ")}`);
  }
  if (well.dissolved.length) {
    parts.push(`dissolved: ${well.dissolved.map((p) => p.name).join(", ")}`);
  }
  if (well.undissolved.length) {
    parts.push(`not dissolved: ${well.undissolved.map((p) => p.name).join(", ")}`);
  }
  if (well.reacted.length) {
    parts.push(`fizzed away: ${well.reacted.map((p) => p.name).join(", ")}`);
  }
  if (well.contaminated) parts.push("cross-contaminated");
  return parts.join("; ");
}

export class BenchScene extends Phaser.Scene {
  private beaker!: Beaker;
  private spotHighlight!: Phaser.GameObjects.Graphics;

  // Everything below that changes during play is (re)set in init(), not
  // here: restarting a scene (the R shortcut) reuses this same object, so
  // values given next to a field would carry over from the last run.

  // Game state, separate from the drawings (see model/).
  faucetModel!: FaucetModel;
  beakerModel!: BeakerModel;
  gasValveModel!: GasValveModel;
  drawerModel!: DrawerModel;
  burnerModel!: BurnerModel;

  private flame!: Flame;
  private tooltip!: Tooltip;
  private hclBottle!: HclBottle;
  private fizzes!: Fizzing[];
  // Whether any bubbles are drawn, so the last frame of a fizz gets cleared.
  private fizzesShown = false;
  // The two spot plates, stacked in the drawer to start. They're the same:
  // which one you use for what is up to you.
  private plates!: WellPlate[];
  // Takes a scoop from the box in the drawer. Only works while it's open.
  private scoopBox!: Phaser.GameObjects.Zone;

  // Testing shortcuts only work while their sticky note is up (H).
  private shortcutsOn!: boolean;
  private notes!: Map<string, StickyNote>;

  // Everything that can be carried, so the scene can find what's resting
  // where (e.g. to hide what's in the drawer when it shuts).
  private things!: Carryable[];

  private gasValve!: GasValve;

  // Your notes, kept while the notebook is closed. Restarting clears them.
  private notebookModel!: NotebookModel;

  // The thing in hand that's glowing (updateHeldGlow), or null.
  private glowing!: Carryable | null;

  // Whether the custom cursor is showing, so it's only set when it changes.
  private cursorShown!: boolean | null;

  // Where the scoop's bowl was a moment ago while it's being rubbed on the
  // towel, or null when it isn't.
  private lastWipe!: { x: number; y: number } | null;

  // The open sample box and the dimmed bench behind it, while one is open.
  private openBox!: Phaser.GameObjects.GameObject[];
  // Which close-up is open, if any. The box and plate are zoomed-in views of
  // the bench, so what's in hand is drawn bigger; the notebook isn't.
  private openKind!: "box" | "plate" | "notebook" | "note" | "poster" | "towel" | null;

  // A splint standing upright in a spot-plate well, in the plate close-up.
  // While it's there it stays put instead of following the pointer;
  // `stirring` is true while the button is held down.
  private stir!: {
    well: number;
    x: number;
    y: number;
    stirring: boolean;
    phase: number;
    // Seconds of stirring so far in this well, and what to redraw when the
    // powder mixes in.
    stirred: number;
    plate: WellPlate;
    closeUp: PlateCloseUp;
  } | null;

  private reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  // What's being carried right now, or null for nothing.
  private held!: Carryable | null;

  constructor() {
    super("bench");
  }

  // Runs before create() on every start, including restarts. `data` is what
  // restart() passes along: just whether shortcuts were on.
  init(data: { shortcutsOn?: boolean }) {
    this.faucetModel = new FaucetModel();
    this.beakerModel = new BeakerModel();
    this.gasValveModel = new GasValveModel();
    this.drawerModel = new DrawerModel();
    this.burnerModel = new BurnerModel();
    this.shortcutsOn = data.shortcutsOn ?? false;
    this.notes = new Map();
    this.things = [];
    this.openBox = [];
    this.openKind = null;
    this.stir = null;
    this.held = null;
    this.fizzes = [];
    this.fizzesShown = false;
    this.cursorShown = null;
    this.glowing = null;
    this.lastWipe = null;
    this.notebookModel = new NotebookModel(
      MYSTERY_LABELS,
      MYSTERY_SAMPLES.map((sample) => sample.name),
    );
  }

  create() {
    const bench = this.add.graphics().setDepth(BENCH_DEPTH);
    drawRoom(bench);
    drawFixtures(this, bench);

    this.spotHighlight = this.add.graphics().setDepth(SPOT_HIGHLIGHT_DEPTH);

    this.showCursor(true);

    this.beaker = new Beaker(this, 0, 0, this.beakerModel);
    this.makeCarryable(this.beaker);
    this.rest(this.beaker, SPOTS[0]);

    // Clicking the splint box with nothing in hand takes a fresh splint out
    // of it. The box never runs out.
    this.add
      .zone(SPLINT_BOX.x, SPLINT_BOX.y, SPLINT_BOX.width, SPLINT_BOX.height)
      .setOrigin(0, 0)
      .setInteractive()
      .on(
        "pointerdown",
        (
          pointer: Phaser.Input.Pointer,
          _localX: number,
          _localY: number,
          event: Phaser.Types.Input.EventData,
        ) => {
          if (this.held) return;
          const splint = new Splint(this, pointer.worldX, pointer.worldY);
          this.makeCarryable(splint);
          this.pickUp(splint, pointer);
          event.stopPropagation();
        },
      );

    // The pH strip box works the same way: with nothing in hand, a click
    // takes out a fresh strip.
    this.add
      .zone(PH_BOX.x, PH_BOX.y, PH_BOX.width, PH_BOX.height)
      .setOrigin(0, 0)
      .setInteractive()
      .on(
        "pointerdown",
        (
          pointer: Phaser.Input.Pointer,
          _localX: number,
          _localY: number,
          event: Phaser.Types.Input.EventData,
        ) => {
          if (this.held) return;
          const strip = new PhStrip(this, pointer.worldX, pointer.worldY);
          this.makeCarryable(strip);
          this.pickUp(strip, pointer);
          event.stopPropagation();
        },
      );

    // The bottle of HCl. With nothing in hand, a click takes its dropper out,
    // full. With the dropper in hand, a click puts it back, where it fills
    // up again.
    this.hclBottle = new HclBottle(this, HCL_BOTTLE.x, HCL_BOTTLE.y);
    this.hclBottle.on(
      "pointerdown",
      (
        pointer: Phaser.Input.Pointer,
        _localX: number,
        _localY: number,
        event: Phaser.Types.Input.EventData,
      ) => {
        if (this.held instanceof Dropper) {
          this.returnDropper();
          event.stopPropagation();
          return;
        }
        if (this.held || !this.hclBottle.model.dropperIn) return;
        this.hclBottle.model.dropperIn = false;
        this.hclBottle.refresh();
        this.pickUp(new Dropper(this, pointer.worldX, pointer.worldY), pointer);
        console.log("Dropper out: full of HCl");
        event.stopPropagation();
      },
    );

    // The pH poster on the wall opens big, whatever's in hand.
    this.add
      .zone(PH_POSTER.x, PH_POSTER.y, PH_POSTER.width, PH_POSTER.height)
      .setOrigin(0, 0)
      .setInteractive()
      .on(
        "pointerdown",
        (
          _pointer: Phaser.Input.Pointer,
          _localX: number,
          _localY: number,
          event: Phaser.Types.Input.EventData,
        ) => {
          this.openPoster();
          // Otherwise the same click reaches the scene and sets down
          // whatever's in hand.
          event.stopPropagation();
        },
      );

    // The boxes are part of the static bench drawing, so an invisible Zone
    // over each is what catches the click. A box opens whether or not
    // you're holding something. What you hold stays in hand, drawn at the
    // close-up's scale.
    this.add
      .zone(SCIOLY_BOX.x, SCIOLY_BOX.y, SCIOLY_BOX.width, SCIOLY_BOX.height)
      .setOrigin(0, 0)
      .setInteractive()
      .on("pointerdown", () =>
        this.openSampleBox(SCIOLY_SAMPLES, "SCIOLY", BOX_SCIOLY),
      );
    // The mystery box: unknowns labeled A to H instead of numbered.
    this.add
      .zone(MYSTERY_BOX.x, MYSTERY_BOX.y, MYSTERY_BOX.width, MYSTERY_BOX.height)
      .setOrigin(0, 0)
      .setInteractive()
      .on("pointerdown", () =>
        this.openSampleBox(MYSTERY_SAMPLES, "MYSTERY", BOX_MYSTERY, MYSTERY_LABELS, 4),
      );

    this.input.keyboard?.on("keydown-ESC", () => this.closeBox());

    new NotebookIcon(this, () => this.toggleNotebook(), UI_DEPTH);
    this.tooltip = new Tooltip(this, TOOLTIP_DEPTH);

    // Sticky notes on the wall (data/notes.ts). A note with content opens
    // big when clicked.
    for (const note of WALL_NOTES) {
      const content = this.noteContent(note.id);
      const sticky = new StickyNote(
        this,
        note,
        SPOT_HIGHLIGHT_DEPTH + 1,
        content ? () => this.openNote(note, content) : undefined,
      );
      this.notes.set(note.id, sticky);
    }
    this.notes.get("shortcuts")?.setShown(this.shortcutsOn);

    // The dish towel on the wall behind the sink.
    new Rag(this, () => this.useRag(), SPOT_HIGHLIGHT_DEPTH + 1);

    // Testing shortcuts (debug/shortcuts.ts), only when running locally.
    if (import.meta.env.DEV) {
      for (const { key } of SHORTCUTS) {
        this.input.keyboard?.on(`keydown-${key}`, () => this.runShortcut(key));
      }
      this.input.keyboard?.on(`keydown-${PANEL_KEY}`, () => {
        this.shortcutsOn = !this.shortcutsOn;
        if (!this.shortcutsOn && this.openKind === "note") this.closeBox();
        if (!this.shortcutsOn) this.tooltip.hide();
        this.notes.get("shortcuts")?.setShown(this.shortcutsOn);
      });
    }

    const sink = SPOTS.find((spot) => spot.name === "sink")!;
    new Faucet(
      this,
      this.faucetModel,
      {
        onHandleClick: () => {
          // One thing at a time (SPEC.md → Controls): with something in
          // hand, the click falls through and sets it down instead.
          if (this.held) return false;
          console.log(`Faucet ${this.faucetModel.on ? "off" : "on"}`);
        },
        onWaterClick: () => console.log("Water clicked"),
      },
      // The stream sits just behind anything resting in the sink, so a
      // beaker there hides the water's lower end, as if it's pouring in.
      { handle: SPOT_HIGHLIGHT_DEPTH + 1, stream: sink.y - 1 },
    );

    new Drawer(
      this,
      this.drawerModel,
      {
        // One thing at a time: with something in hand, the click sets it
        // down instead (into the drawer, if it's open and nearest).
        onClick: () => (this.held ? false : undefined),
        onToggled: () => {
          console.log(`Drawer ${this.drawerModel.open ? "open" : "closed"}`);
          this.showDrawerContents();
          this.scoopBox.input!.enabled = this.drawerModel.open;
        },
      },
      SPOT_HIGHLIGHT_DEPTH - 0.5,
    );

    // The drawer starts stocked: the striker, two spot plates, and a
    // pipette. The box of scoops is part of the drawer's drawing.
    const spot = (name: string) => SPOTS.find((s) => s.name === name)!;
    this.plates = [new WellPlate(this, 0, 0), new WellPlate(this, 0, 0)];
    const stock: Array<[Carryable, string]> = [
      [new Striker(this, 0, 0), "drawer-left"],
      ...this.plates.map((plate): [Carryable, string] => [plate, "drawer-middle"]),
      [new Pipette(this, 0, 0), "drawer-right"],
    ];
    for (const [thing, spotName] of stock) {
      this.makeCarryable(thing);
      this.rest(thing, spot(spotName));
    }
    // The second plate sits on top of the first: a little higher, and drawn
    // (and clicked) first.
    const [bottom, top] = this.plates;
    top.setPosition(bottom.x, bottom.y - 8).setDepth(bottom.depth + 1);
    this.showDrawerContents();

    // Like the splint box: with nothing in hand, a click takes a fresh
    // scoop. Its depth puts it above the drawer's other contents, which
    // decides who gets the click where they overlap.
    this.scoopBox = this.add
      .zone(SCOOP_BOX.x, SCOOP_BOX.y, SCOOP_BOX.width, SCOOP_BOX.height)
      .setOrigin(0, 0)
      .setDepth(900)
      .setInteractive()
      .on(
        "pointerdown",
        (
          pointer: Phaser.Input.Pointer,
          _localX: number,
          _localY: number,
          event: Phaser.Types.Input.EventData,
        ) => {
          if (this.held) return;
          const scoop = new Scoop(this, pointer.worldX, pointer.worldY);
          this.makeCarryable(scoop);
          this.pickUp(scoop, pointer);
          event.stopPropagation();
        },
      );
    this.scoopBox.input!.enabled = this.drawerModel.open;

    this.flame = new Flame(this, this.burnerModel, this.gasValveModel, BURNER.baseY);

    this.gasValve = new GasValve(
      this,
      this.gasValveModel,
      {
        // One thing at a time, same as the faucet, except for the striker:
        // you can turn the gas up while holding it ready to strike.
        onClick: () =>
          this.held && !(this.held instanceof Striker) ? false : undefined,
        onTurned: () => {
          const { level } = this.gasValveModel;
          console.log(`Gas: ${level === 0 ? "off" : `level ${level}`}`);
        },
      },
      SPOT_HIGHLIGHT_DEPTH + 1,
    );

    // Letting go stops stirring; the splint stays standing in the well.
    this.input.on("pointerup", () => {
      if (!this.stir?.stirring) return;
      this.stir.stirring = false;
      if (this.held instanceof Splint) this.poseInWell(this.held);
    });

    this.input.on("pointermove", (pointer: Phaser.Input.Pointer) =>
      this.carry(pointer),
    );

    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      // While a box is open, clicks belong to the box: nothing in hand gets
      // set down until it's closed.
      if (!this.held || this.openBox.length) return;

      // With the striker in hand, a click with its cup over the burner's
      // mouth is a strike, not a set-down.
      if (this.held instanceof Striker && this.cupOverBurner(this.held)) {
        this.strike(this.held);
        return;
      }
      // The dropper only goes back in its bottle: an acid-wet dropper
      // isn't laid down on the bench.
      if (this.held instanceof Dropper) {
        console.log("The dropper goes back in its bottle");
        return;
      }
      // With the pipette's tip in the beaker, a click draws water up. The
      // pointer may be off the beaker: it's up the stem from the tip.
      if (this.held instanceof Pipette && this.fillPipette(this.held)) return;
      this.setDown(pointer);
    });
  }

  // Runs every frame. `delta` is the milliseconds since the last frame, so
  // filling takes the same time however fast the browser draws.
  update(_time: number, delta: number) {
    // Before stirring, which may redraw the close-up mid-mix on top of this.
    this.developStrips(delta);
    this.updateFizzes(delta);
    this.updateCursor();
    this.updateHeldGlow();

    if (this.stir?.stirring && this.held instanceof Splint) {
      this.stir.phase += (delta / 1000) * STIR_TURNS_PER_SECOND * Math.PI * 2;
      this.poseInWell(this.held);
      this.stirred(this.held, delta);
    }

    // Turning the gas off puts the flame out.
    if (!this.gasValveModel.on) this.burnerModel.lit = false;
    this.gasValve.update(delta, this.burnerModel.lit);
    this.flame.update(delta, this.flameTint());

    const filling =
      this.faucetModel.on && this.beaker.restingOn === "sink";

    if (!filling) {
      this.beakerModel.stopFilling();
      return;
    }

    const wasOverflowing = this.beakerModel.overflowing;
    this.beakerModel.fill(delta / FILL_MS);
    this.beaker.refresh();
    if (this.beakerModel.overflowing && !wasOverflowing) {
      console.log("Beaker overflowing into the sink");
    }
  }

  // Interim (SPEC.md → D): clicking the box opens it straight into a close-up
  // of its wells. Pulling it out onto the work spot comes later.
  // Dims the bench behind a close-up (the open box, the spot plate). It's
  // interactive and on top, so it soaks up clicks and nothing on the bench
  // reacts while a close-up is open. Clicking it closes the close-up.
  private addBackdrop() {
    return this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, INK, 0.5)
      .setOrigin(0, 0)
      .setDepth(TRAY_DEPTH)
      .setInteractive()
      .on(
        "pointerdown",
        (
          pointer: Phaser.Input.Pointer,
          localX: number,
          localY: number,
          event: Phaser.Types.Input.EventData,
        ) => {
          // Things aimed by their tip can have the tip over the close-up
          // while the pointer, further up the handle, is off it, out here.
          // Then the click belongs to the close-up, not the backdrop.
          const tip = this.stir ? null : this.contactPoint();
          const plate = this.openBox.find((thing) => thing instanceof PlateCloseUp);
          if (this.openKind === "plate" && tip && plate?.onPlate(tip.x, tip.y)) {
            plate.emit("pointerdown", pointer, localX, localY, event);
            return;
          }
          if (this.openKind === "towel" && this.bowlOnTowel()) {
            event.stopPropagation();
            return;
          }
          if (this.openKind === "box" && this.touchTray()) {
            event.stopPropagation();
            return;
          }
          this.closeBox();
          // The close-up is gone by now, so without this the same click
          // would reach the scene and set down whatever's in hand.
          event.stopPropagation();
        },
      );
  }

  // What each wall note says, by id. Notes without content are decoration.
  // Content is built when asked for, so it can reflect the game's state.
  private noteContent(id: string): NoteContent | null {
    if (id === "shortcuts") return shortcutsNote();
    return null;
  }

  private openNote(note: WallNote, content: NoteContent) {
    this.closeBox();
    const backdrop = this.addBackdrop();
    const closeUp = new NoteCloseUp(
      this,
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      note,
      content,
    ).setDepth(TRAY_DEPTH + 1);
    this.openBox = [backdrop, closeUp];
    this.openKind = "note";
    this.carry(this.input.activePointer);
  }

  // The notebook icon opens the notebook over whatever's open, or closes it
  // if it's already open.
  private toggleNotebook() {
    const wasOpen = this.openKind === "notebook";
    this.closeBox();
    if (wasOpen) return;

    const backdrop = this.addBackdrop();
    const page = new Notebook(
      this,
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2 + 10,
      this.notebookModel,
      SCIOLY_SAMPLES,
    ).setDepth(TRAY_DEPTH + 1);
    this.openBox = [backdrop, page];
    this.openKind = "notebook";
    this.carry(this.input.activePointer);
  }

  // The pH poster, big. Holding a strip, you hold it up against the chart
  // (see carry()).
  private openPoster() {
    if (this.openBox.length) return;
    const backdrop = this.addBackdrop();
    const poster = new PhPoster(this, GAME_WIDTH / 2, GAME_HEIGHT / 2).setDepth(
      TRAY_DEPTH + 1,
    );
    this.openBox = [backdrop, poster];
    this.openKind = "poster";
    this.carry(this.input.activePointer);
  }

  // Open a box of powders into its close-up. `labels` and `columns` are
  // passed on to the tray: the mystery box letters its wells, in 2 rows of 4.
  private openSampleBox(
    samples: Sample[],
    name: string,
    color: number,
    labels?: string[],
    columns?: number,
  ) {
    if (this.openBox.length) return;
    const backdrop = this.addBackdrop();

    const tray = new SampleTray(
      this,
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2 + 40,
      samples,
      name,
      color,
      (sample) => {
        // A splint or scoop goes by where it touches, not the pointer.
        if (this.contactPoint()) {
          if (!this.touchTray()) this.closeBox();
        } else {
          this.pickFromWell(sample);
        }
      },
      // With hints on, hovering a powder names it, even in the mystery box:
      // that's what hints are for. A splint or scoop names the powder it's
      // touching instead (carry()).
      (sample, x, y) => {
        if (this.contactPoint()) return;
        if (sample && this.shortcutsOn) this.tooltip.show(sample.name, x, y);
        else this.tooltip.hide();
      },
      labels,
      columns,
    ).setDepth(TRAY_DEPTH + 1);

    this.openBox = [backdrop, tray];
    this.openKind = "box";
    this.carry(this.input.activePointer);
  }

  // The spot plate's close-up. With a filled pipette in hand, a click drops
  // its liquid into the well under the pipette's tip (wherever the pointer
  // is). With nothing in hand, clicking the plate's rim picks the plate up.
  private openPlate(plate: WellPlate) {
    if (this.openBox.length) return;
    const backdrop = this.addBackdrop();
    const closeUp = new PlateCloseUp(
      this,
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      plate.model,
    ).setDepth(TRAY_DEPTH + 1);

    closeUp.on(
      "pointerdown",
      (
        pointer: Phaser.Input.Pointer,
        _localX: number,
        _localY: number,
        event: Phaser.Types.Input.EventData,
      ) => {
        event.stopPropagation();
        const held = this.held;
        const { worldX, worldY } = pointer;

        // A developed strip standing in a well can be lifted out with an
        // empty hand.
        const stripCell = closeUp.stripAt(worldX, worldY);
        if (!held && stripCell >= 0) {
          this.liftStrip(plate, closeUp, stripCell, pointer);
          return;
        }

        // The dropper squeezes one well's worth of acid into the well its
        // tip is in. It holds two. This goes by the tip, not the pointer:
        // the pointer is well above the tip, so over a back-row well it's
        // off the plate, and would close it.
        if (held instanceof Dropper) {
          const tip = held.tipPosition();
          const cell = closeUp.cellAt(tip.x, tip.y);
          if (cell >= 0) {
            this.dropAcid(held, plate, closeUp, cell);
            return;
          }
          // Between wells: a miss, not a click off the plate.
          if (closeUp.onPlate(tip.x, tip.y)) return;
        }

        // A splint or scoop in hand goes by the end that touches the well
        // (the cursor is hidden; see updateCursor). Like the dropper, this
        // comes first: the pointer is up and to the right of that end, so
        // it can be off the plate while the end is over a well.
        if (held instanceof Splint && !this.stir) {
          const end = held.endPosition();
          const cell = closeUp.cellAt(end.x, end.y);
          // Only a well with liquid in it: there's nothing to stir in a dry
          // one.
          if (cell >= 0 && plate.model.cells[cell]?.liquid) {
            this.standInWell(held, plate, closeUp, cell);
            return;
          }
          if (closeUp.onPlate(end.x, end.y)) return;
        }

        // A loaded scoop tips its powder into the well under its bowl. A
        // scoop with traces of a different powder on it cross-contaminates
        // the well.
        if (held instanceof Scoop) {
          const bowl = held.bowlPosition();
          const cell = closeUp.cellAt(bowl.x, bowl.y);
          if (cell >= 0) {
            this.scoopInto(held, plate, closeUp, cell);
            return;
          }
          if (closeUp.onPlate(bowl.x, bowl.y)) return;
        }

        if (held instanceof PhStrip) {
          const tip = held.tipPosition();
          const cell = closeUp.cellAt(tip.x, tip.y);
          if (cell >= 0) {
            this.dipStrip(held, plate, closeUp, cell);
            return;
          }
          if (closeUp.onPlate(tip.x, tip.y)) return;
        }

        if (held instanceof Pipette) {
          const tip = held.tipPosition();
          const cell = closeUp.cellAt(tip.x, tip.y);
          if (cell >= 0) {
            this.dropFromPipette(held, plate, closeUp, cell);
            return;
          }
          if (closeUp.onPlate(tip.x, tip.y)) return;
        }

        // Above the plate, where only the back row's strips reach: a click
        // that misses them is a click on the dimmed bench, which closes it.
        if (!closeUp.onPlate(worldX, worldY)) {
          this.closeBox();
          return;
        }

        // A splint standing in a well stays put, and the cursor is back, so
        // this goes by the pointer: clicking another well with liquid moves
        // it there, and anywhere else on the plate lifts it back out.
        if (held instanceof Splint && this.stir) {
          const cell = closeUp.cellAt(worldX, worldY);
          if (cell >= 0 && plate.model.cells[cell]?.liquid) {
            this.standInWell(held, plate, closeUp, cell);
          } else {
            this.liftFromWell();
          }
          return;
        }
        // In hand, with its end off the plate but the pointer on it.
        if (isTool(held)) return;


        if (!held) {
          const cell = closeUp.cellAt(pointer.worldX, pointer.worldY);
          if (cell >= 0) {
            console.log(`Well ${cell + 1}: ${describeWell(plate.model.cells[cell])}`);
            return;
          }
          this.closeBox();
          this.pickUp(plate, pointer);
        }
      },
    );

    this.openBox = [backdrop, closeUp];
    this.openKind = "plate";
    this.carry(this.input.activePointer);
  }

  // Stand the splint in hand upright in a well of the plate close-up, and
  // start stirring.
  private standInWell(splint: Splint, plate: WellPlate, closeUp: PlateCloseUp, cell: number) {
    const at = closeUp.cellPosition(cell);
    // Moving to another well abandons any half-done stir.
    if (this.stir) {
      closeUp.refresh();
      splint.setWashProgress(0);
    }
    this.stir = {
      well: cell,
      x: at.x,
      y: at.y,
      stirring: true,
      phase: 0,
      stirred: 0,
      plate,
      closeUp,
    };
    this.poseInWell(splint);
    console.log(`Splint in well ${cell + 1} (${plate.model.cells[cell]!.liquid!.name})`);
  }

  // A drop into an empty well starts it; a drop into one that already has
  // something just adds a little more. Each uses one of the pipette's four
  // wells' worth.
  private dropFromPipette(pipette: Pipette, plate: WellPlate, closeUp: PlateCloseUp, cell: number) {
    const liquid = pipette.model.squeeze();
    if (!liquid) {
      console.log("Pipette is empty: refill it from the beaker");
      return;
    }
    pipette.refresh();
    const fizz = plate.model.addLiquid(cell, liquid);
    closeUp.refresh();
    plate.refresh();
    console.log(`Drop of ${liquid.name} in well ${cell + 1} (${pipette.model.drops} left)`);
    this.startFizz(plate, cell, fizz);
  }

  // Draw water up into the pipette from the beaker: its tip has to be in
  // the beaker's water, since the cursor's hidden and the tip is what you
  // aim with. Fills it to four wells' worth, however much was left.
  private fillPipette(pipette: Pipette) {
    const tip = pipette.tipPosition();
    if (!this.beaker.containsPoint(tip.x, tip.y)) return false;
    if (this.beaker.model.level <= 0) {
      console.log("The beaker is empty");
      return true;
    }
    pipette.model.fill(WATER);
    pipette.refresh();
    console.log("Pipette filled with water");
    return true;
  }

  private scoopInto(scoop: Scoop, plate: WellPlate, closeUp: PlateCloseUp, cell: number) {
    const dirty = scoop.model.carriesResidue();
    const powder = scoop.model.dump();
    if (!powder) {
      console.log("Scoop is empty");
      return;
    }
    const fizz = plate.model.dump(cell, powder, dirty);
    scoop.refresh();
    closeUp.refresh();
    plate.refresh();
    console.log(`Scooped into well ${cell + 1}: ${describeWell(plate.model.cells[cell])}`);
    this.startFizz(plate, cell, fizz);
  }

  // Where a tool in hand (isTool) or the dropper touches things in a
  // close-up: the end of the splint, the scoop's bowl, the pipette's or
  // dropper's tip, the strip's pad. Null for anything else.
  private contactPoint() {
    if (this.held instanceof Dropper) return this.held.tipPosition();
    if (this.held instanceof Splint) return this.held.endPosition();
    if (this.held instanceof Scoop) return this.held.bowlPosition();
    if (this.held instanceof Pipette) return this.held.tipPosition();
    if (this.held instanceof PhStrip) return this.held.tipPosition();
    return null;
  }

  // A click in the open sample box with a splint or scoop in hand, going by
  // where it touches (contactPoint), not the pointer. Returns false if that
  // isn't on the tray, so the click should close the box.
  private touchTray(): boolean {
    const at = this.contactPoint();
    const tray = this.openBox.find((thing) => thing instanceof SampleTray);
    if (!at || !tray) return false;
    const sample = tray.sampleAt(at.x, at.y);
    if (sample) this.pickFromWell(sample);
    return sample !== null || tray.onTray(at.x, at.y);
  }

  // Clicking a well: with a splint in hand, dip it; otherwise just say what
  // the well holds.
  private pickFromWell(sample: Sample) {
    if (this.held instanceof Scoop) {
      const scoop = this.held;
      if (scoop.model.fill(sample)) {
        scoop.refresh();
        console.log(`Scoop filled: ${sample.name}`);
      } else {
        console.log(`Scoop already has ${scoop.model.contents!.name} in it`);
      }
      return;
    }
    if (!(this.held instanceof Splint)) {
      console.log(sample.name);
      return;
    }
    const splint = this.held;
    if (splint.model.dip(sample)) {
      splint.refresh();
      console.log(
        `Splint coated: ${splint.model.coating.map((s) => s.name).join(" + ")}`,
      );
    } else {
      console.log(`${sample.name} won't stick to a dry splint`);
    }
  }

  private closeBox() {
    this.tooltip?.hide();
    this.liftFromWell();
    for (const thing of this.openBox) thing.destroy();
    this.openBox = [];
    this.openKind = null;
    this.carry(this.input.activePointer);
  }

  // Each object sets up its own hit area; this wires up the click that picks
  // it up.
  private makeCarryable(thing: Carryable) {
    this.things.push(thing);
    thing.on(
      "pointerdown",
      (
        pointer: Phaser.Input.Pointer,
        _localX: number,
        _localY: number,
        event: Phaser.Types.Input.EventData,
      ) => {
        // A spot plate sitting on the counter opens into its close-up instead
        // of being picked up, whatever's in hand.
        if (thing instanceof WellPlate && isCounterSpot(thing.restingOn)) {
          this.openPlate(thing);
          event.stopPropagation();
          return;
        }

        // With something in hand, clicking another object uses the carried
        // thing on it (SPEC.md → Controls). If that does nothing, the click
        // falls through to the scene and sets the carried thing down.
        if (this.held) {
          if (this.use(this.held, thing)) event.stopPropagation();
          return;
        }
        this.pickUp(thing, pointer);
        // The same click would otherwise reach the scene's pointerdown and
        // set the thing straight back down.
        event.stopPropagation();
      },
    );
  }

  // Use the carried thing on a target. Returns true if something happened.
  private use(carried: Carryable, target: Carryable) {
    if (carried instanceof Pipette && target instanceof Beaker) {
      return this.fillPipette(carried);
    }
    if (
      carried instanceof Splint &&
      target instanceof Beaker &&
      target.model.level > 0
    ) {
      carried.model.wet = true;
      carried.refresh();
      console.log("Splint dipped: wet");
      return true;
    }
    return false;
  }

  private pickUp(thing: Carryable, pointer: Phaser.Input.Pointer) {
    this.held = thing;
    thing.restingOn = null;
    // The carried thing sits under the pointer, so it would catch every
    // click itself and hide whatever it's held over. Switch its own input
    // off while it's in hand.
    if (thing.input) thing.input.enabled = false;
    thing.setDepth(CARRIED_DEPTH);
    this.carry(pointer);
  }

  // Some things can leave the bench, from below the counter (SPEC.md →
  // Controls). Splints and pH strips go in the trash, or onto the floor
  // anywhere else. Scoops go only in the dish tub, to be washed. Anywhere
  // else, things get set down on a spot as usual.
  private disposal(thing: Carryable, x: number, y: number) {
    if (y < COUNTER_LIP_BOTTOM) return null;
    if (this.drawerModel.open && inside(DRAWER_INSIDE, x, y)) return null;
    const inTub = inside(DISH_BIN, x, y);
    if (thing instanceof Scoop) return inTub ? "dishes" : null;
    if (!(thing instanceof Splint || thing instanceof PhStrip) || inTub) return null;
    return inside(TRASH_BAY, x, y) ? "trash" : "floor";
  }

  // Stand the held splint upright with its tip in the stir well, leaning and
  // circling a little if it's being stirred.
  private poseInWell(splint: Splint) {
    if (!this.stir) return;
    const { x, y, stirring, phase } = this.stir;
    const moving = stirring && !this.reducedMotion;
    // With reduced motion, a held stir just leans the stick, without
    // circling.
    const lean = stirring ? (moving ? Math.cos(phase) : 1) * STIR_LEAN_DEGREES : 0;
    splint.setAngle(UPRIGHT + lean);
    splint.placeTipAt(
      x + (moving ? Math.cos(phase) * STIR_RADIUS_X : 0),
      y + (moving ? Math.sin(phase) * STIR_RADIUS_Y : 0),
    );
  }

  // Counts stirring time. After enough of it, any powder on the splint's
  // tip washes into the well: dissolving or floating, per powder.
  private stirred(splint: Splint, delta: number) {
    const stir = this.stir;
    if (!stir) return;

    // What stirring this splint would do to the well: powder on its tip
    // washes in, and a dirty splint cross-contaminates. If nothing would
    // change (a clean splint, or a well that already has it all), there's
    // nothing to mix.
    const key = stir.plate.model.wellKey(stir.well);
    const { coating } = splint.model;
    const dirty = splint.model.carriesResidueInto(key);
    const from = stir.plate.model.cells[stir.well];
    const to = stir.plate.model.previewStir(stir.well, coating, dirty);
    if (!from || !to || sameWell(from, to)) return;
    stir.stirred += delta / 1000;

    // While stirring, show the change happening: the well blending toward
    // what it'll hold, the tip going murky, the powder fading off it.
    const t = Math.min(1, stir.stirred / STIR_SECONDS_TO_MIX);
    if (t < 1) {
      stir.closeUp.refresh({ cell: stir.well, to, t });
      if (coating.length) splint.setWashProgress(t);
      return;
    }

    const powders = splint.model.stirInto(key);
    const fizz = stir.plate.model.stirIn(stir.well, powders, dirty);
    splint.setWashProgress(0);
    stir.closeUp.refresh();
    stir.plate.refresh();
    console.log(
      `Stirred into well ${stir.well + 1}: ${describeWell(stir.plate.model.cells[stir.well])}`,
    );
    this.startFizz(stir.plate, stir.well, fizz);
  }

  // Put the strip in hand into a well. It leaves your hand and stands in the
  // well, reading that well's pH; its color comes in over the next second or
  // so (developStrips). A strip is good for one well.
  private dipStrip(strip: PhStrip, plate: WellPlate, closeUp: PlateCloseUp, cell: number) {
    const well = plate.model.cells[cell];
    if (!well?.liquid) {
      console.log(`Well ${cell + 1} is dry: nothing for the strip to read`);
      return;
    }
    if (plate.model.strips[cell]) {
      console.log(`Well ${cell + 1} already has a strip in it`);
      return;
    }
    if (!strip.model.dip(wellPH(well))) {
      console.log("That strip's already been used");
      return;
    }
    plate.model.strips[cell] = strip.model;
    this.things = this.things.filter((thing) => thing !== strip);
    strip.destroy();
    this.held = null;
    closeUp.refresh();
    plate.refresh();
    console.log(`pH strip in well ${cell + 1}`);
  }

  // Take a strip back out of its well, into your hand, once it's done
  // developing.
  private liftStrip(
    plate: WellPlate,
    closeUp: PlateCloseUp,
    cell: number,
    pointer: Phaser.Input.Pointer,
  ) {
    const model = plate.model.strips[cell]!;
    if (!model.ready) {
      console.log("Still developing");
      return;
    }
    plate.model.strips[cell] = null;
    closeUp.refresh();
    plate.refresh();
    const strip = new PhStrip(this, pointer.worldX, pointer.worldY, model);
    this.makeCarryable(strip);
    this.pickUp(strip, pointer);
    console.log(`pH strip from well ${cell + 1} reads pH ${Math.round(model.reading!)}`);
  }

  // Bring in the color on any strips that are developing, redrawing the
  // plate (and its close-up, if open) to match.
  private developStrips(delta: number) {
    for (const plate of this.plates) {
      let changed = false;
      for (const strip of plate.model.strips) {
        if (strip?.develop(delta / PH_DEVELOP_MS)) changed = true;
      }
      if (!changed) continue;
      plate.refresh();
      // The close-up only shows one plate, but redrawing it either way is
      // harmless.
      const closeUp = this.openBox.find((thing) => thing instanceof PlateCloseUp);
      closeUp?.refresh();
    }
  }

  // A carbonate met acid in a well: start it bubbling. The hardest-fizzing
  // powder in it sets how hard and how long.
  private startFizz(plate: WellPlate, cell: number, fizz: Fizz | null) {
    if (!fizz) return;
    const strength = Math.max(...fizz.powders.map((p) => p.fizz!.strength));
    const seconds = Math.max(...fizz.powders.map((p) => p.fizz!.seconds));
    this.fizzes = this.fizzes.filter((f) => !(f.plate === plate && f.cell === cell));
    this.fizzes.push({
      plate,
      cell,
      strength: strength * (fizz.weak ? WEAK_FIZZ : 1),
      seconds: seconds * (fizz.weak ? WEAK_FIZZ_TIME : 1),
      elapsed: 0,
      fading: fizz.fading,
    });
    console.log(`Well ${cell + 1} fizzes${fizz.weak ? " (weakly)" : ""}`);
  }

  // Bubble the fizzing wells along, on the plates and the open close-up,
  // and let each die down over its time. Once a well stops, it looks like
  // any other: the fizz has to be seen while it happens.
  private updateFizzes(delta: number) {
    if (!this.fizzes.length && !this.fizzesShown) return;
    for (const fizz of this.fizzes) fizz.elapsed += delta / 1000;
    this.fizzes = this.fizzes.filter((fizz) => fizz.elapsed < fizz.seconds);
    this.fizzesShown = this.fizzes.length > 0;

    const closeUp = this.openBox.find((thing) => thing instanceof PlateCloseUp);
    for (const plate of this.plates) {
      const wells = this.fizzes
        .filter((fizz) => fizz.plate === plate)
        .map((fizz) => {
          const t = fizz.elapsed / fizz.seconds;
          return {
            cell: fizz.cell,
            // Hardest at the start, tapering off to nothing.
            intensity: fizz.strength * Math.pow(1 - t, 0.6),
            elapsed: fizz.elapsed,
            fade: Math.min(1, t * 1.25),
            fading: fizz.fading,
          };
        });
      plate.drawFizz(wells, this.reducedMotion);
      if (closeUp?.model === plate.model) closeUp.drawFizz(wells, this.reducedMotion);
    }
  }

  // Squeeze one well's worth of HCl from the dropper into a well.
  private dropAcid(held: Dropper, plate: WellPlate, closeUp: PlateCloseUp, cell: number) {
    if (!held.model.squeeze()) {
      console.log("Dropper is empty: put it back in the bottle to refill it");
      return;
    }
    const fizz = plate.model.addLiquid(cell, HCL);
    held.refresh();
    closeUp.refresh();
    plate.refresh();
    console.log(
      `HCl in well ${cell + 1} (${held.model.drops} left): ${describeWell(plate.model.cells[cell])}`,
    );
    this.startFizz(plate, cell, fizz);
  }

  // Put the dropper in hand back in its bottle. It's full again next time
  // it comes out.
  private returnDropper() {
    if (!(this.held instanceof Dropper)) return;
    this.held.destroy();
    this.held = null;
    this.hclBottle.model.dropperIn = true;
    this.hclBottle.refresh();
    console.log("Dropper back in the HCl bottle");
  }

  // Clicking the dish towel with something in hand. What it does to each
  // thing isn't decided yet (SPEC.md → Objects → Dish towel).
  private useRag() {
    const held = this.held;
    if (!held) {
      console.log("A dish towel, hanging on its hook");
      return;
    }
    // A scoop with leftover specks on it, and nothing heaped in it, opens
    // the towel big to wipe it on.
    if (held instanceof Scoop) {
      if (held.model.contents) console.log("Tip the powder out of the scoop first");
      else if (held.model.residue.length) this.openTowel();
      else console.log("The scoop is already clean");
      return;
    }
    console.log("Wiped it on the towel (no effect yet)");
  }

  private bowlOnTowel() {
    const towel = this.openBox.find((thing) => thing instanceof TowelCloseUp);
    if (!(this.held instanceof Scoop) || !towel) return false;
    const bowl = this.held.bowlPosition();
    return towel.onCloth(bowl.x, bowl.y);
  }

  private openTowel() {
    if (this.openBox.length) return;
    const backdrop = this.addBackdrop();
    const towel = new TowelCloseUp(this, GAME_WIDTH / 2, GAME_HEIGHT / 2 + 20).setDepth(
      TRAY_DEPTH + 1,
    );
    this.openBox = [backdrop, towel];
    this.openKind = "towel";
    this.lastWipe = null;
    this.carry(this.input.activePointer);
  }

  // Dragging the scoop across the towel: the further its bowl rubs along
  // the cloth with the button held down, the more of its leftover specks
  // come off, one by one, landing on the towel.
  private wipeOnTowel(pointer: Phaser.Input.Pointer) {
    const scoop = this.held;
    const towel = this.openBox.find((thing) => thing instanceof TowelCloseUp);
    if (!(scoop instanceof Scoop) || !towel) return;
    const bowl = scoop.bowlPosition();
    if (!pointer.isDown || !towel.onCloth(bowl.x, bowl.y)) {
      this.lastWipe = null;
      return;
    }
    const last = this.lastWipe;
    this.lastWipe = bowl;
    const model = scoop.model;
    if (!last || !model.residue.length) return;

    const residue = [...model.residue];
    const before = specksLeft(model.traces);
    model.wipe(Phaser.Math.Distance.Between(last.x, last.y, bowl.x, bowl.y) / WIPE_DISTANCE);
    const after = specksLeft(model.traces);
    for (let n = after; n < before; n++) {
      // One speck of each leftover powder comes off at a time.
      for (const powder of residue) {
        towel.addSpeck(
          bowl.x + Phaser.Math.Between(-22, 22),
          bowl.y + Phaser.Math.Between(4, 30),
          powder.fill,
        );
      }
    }
    if (before !== after) scoop.refresh();
    if (!model.residue.length) console.log("Scoop wiped clean");
  }

    // The cursor is drawn by the browser, on top of the whole canvas, so
  // nothing in the game can go in front of it. While the thin dropper is in
  // hand the cursor would hide it, so it's switched off and the dropper
  // itself is the pointer.
  private showCursor(shown: boolean) {
    if (shown === this.cursorShown) return;
    this.cursorShown = shown;
    // Vite inlines small files as data: URLs that contain quotes, which make
    // an unquoted url() invalid CSS, and the browser silently ignores it.
    this.input.setDefaultCursor(shown ? `url("${cursorUrl}") 28 22, auto` : "none");
  }

  // The glove cursor shows only with an empty hand: whatever's in hand is
  // the pointer then, so nothing covers it. It's back while a splint stands
  // in a well, since the splint stops following the pointer then.
  private updateCursor() {
    const standing = this.held instanceof Splint && this.stir !== null;
    this.showCursor(!this.held || standing);
  }

  // The close-ups that are zoomed-in views of the bench, where what's in
  // hand is drawn bigger to match. The notebook, notes and poster aren't.
  private zoomedIn() {
    return this.openKind === "box" || this.openKind === "plate" || this.openKind === "towel";
  }

  // Whatever's in hand glows blue around its edges, the glove's color: the
  // cursor is hidden while you hold something, so the glow is what says
  // it's in your hand and not just floating. It moves to whatever's in hand
  // as that changes, and goes when it's set down.
  private updateHeldGlow() {
    const held = this.held;
    if (held === this.glowing) return;
    // Something thrown away has been destroyed already: nothing to clear.
    if (this.glowing?.scene) this.glowing.filters?.external.clear();
    this.glowing = held;
    if (!held) return;
    // Filters need WebGL; with the Canvas renderer this does nothing.
    if (!held.filters) held.enableFilters();
    held.filters?.external.addGlow(HELD_GLOW, 6, 0, 1, false, 10, 12);
  }

  private liftFromWell() {
    if (!this.stir) return;
    // Lifted out before the stir finished: nothing mixed in, so put the
    // well and splint back the way they were.
    this.stir.closeUp.refresh();
    if (this.held instanceof Splint) this.held.setWashProgress(0);
    this.stir = null;
    this.held?.setAngle(0);
    this.carry(this.input.activePointer);
  }

  private carry(pointer: Phaser.Input.Pointer) {
    if (!this.held || this.stir) return;

    // worldX/worldY are already in the 1920×1080 game space, whatever size
    // the canvas is on screen. Each object's position is its base, so shift
    // it down by its hold offset to hold it where it looks natural.
    if (this.openKind === "poster" && this.held instanceof PhStrip) {
      this.held.setScale(POSTER_ZOOM).setAngle(HELD_UP_ANGLE);
      this.held.placeEndAt(pointer.worldX, pointer.worldY);
      return;
    }
    const scale = this.zoomedIn() ? TRAY_ZOOM : depthScale(pointer.worldY);
    if (isTool(this.held)) {
      // Tilted, held like a pencil, so it's clear which end does the work.
      this.held.setScale(scale).holdAt(pointer.worldX, pointer.worldY);
      if (this.openKind === "box") this.hintTouched();
      if (this.openKind === "towel") this.wipeOnTowel(pointer);
    } else {
      this.held
        .setScale(scale)
        .setPosition(
          pointer.worldX,
          pointer.worldY + this.held.holdOffset * scale,
        );
    }

    if (
      this.openKind ||
      this.held instanceof Dropper ||
      this.disposal(this.held, pointer.worldX, pointer.worldY)
    ) {
      this.spotHighlight.clear();
    } else {
      this.highlight(nearestSpot(pointer.worldX, pointer.worldY, this.availableSpots()));
    }
  }

  // With hints on, name the powder a splint or scoop is touching in the
  // open box.
  private hintTouched() {
    const at = this.contactPoint();
    const tray = this.openBox.find((thing) => thing instanceof SampleTray);
    const sample = at && tray ? tray.sampleAt(at.x, at.y) : null;
    if (!sample || !this.shortcutsOn || !tray) {
      this.tooltip.hide();
      return;
    }
    const well = tray.wellTop(sample);
    this.tooltip.show(sample.name, well.x, well.y);
  }

  private setDown(pointer: Phaser.Input.Pointer) {
    if (!this.held) return;

    const disposal = this.disposal(this.held, pointer.worldX, pointer.worldY);
    if (disposal) {
      const what =
        this.held instanceof PhStrip ? "pH strip" : this.held instanceof Scoop ? "Scoop" : "Splint";
      const where = { trash: "in the trash", floor: "on the floor", dishes: "in the dish tub" };
      console.log(`${what} ${where[disposal]}`);
      this.things = this.things.filter((thing) => thing !== this.held);
      this.held.destroy();
    } else {
      this.rest(this.held, nearestSpot(pointer.worldX, pointer.worldY, this.availableSpots()));
    }

    this.held = null;
    this.spotHighlight.clear();
  }

  // The flame colors of whatever is being burned right now: the powders on
  // a carried splint whose tip is in the flame. Powders that don't color a
  // flame are left out, so they leave it as it is.
  private flameTint() {
    const splint = this.held;
    if (!(splint instanceof Splint) || this.openBox.length) return [];
    const flame = this.flame.bounds();
    if (!flame) return [];
    const tip = splint.tipPosition();
    if (!flame.contains(tip.x, tip.y)) return [];
    return splint.model.coating
      .map((sample) => sample.flame)
      .filter((color): color is number => color !== null);
  }

  // The burner's mouth and the air just above it, where the striker's cup
  // has to be for a strike to reach the gas.
  private cupOverBurner(striker: Striker) {
    const cup = striker.cupPosition();
    const mouth = burnerTop();
    return (
      Math.abs(cup.x - mouth.x) <= 60 &&
      cup.y >= mouth.y - 130 &&
      cup.y <= mouth.y + 20
    );
  }

  // Squeezing the striker: always sparks. Whether it lights depends on the
  // gas level and some luck (BurnerModel.LIGHT_CHANCE); if it doesn't,
  // strike again.
  private strike(striker: Striker) {
    const cup = striker.cupPosition();
    this.sparks(cup.x, cup.y);
    if (this.burnerModel.lit) return;
    const level = this.gasValveModel.level;
    if (this.burnerModel.strike(level)) {
      console.log("Burner lit");
    } else {
      console.log(level === 0 ? "Sparks, but no gas" : `Sparks, no catch (gas level ${level})`);
    }
  }

  // A quick burst of short yellow rays that fades out.
  private sparks(x: number, y: number) {
    const burst = this.add.graphics().setDepth(CARRIED_DEPTH + 1);
    for (let i = 0; i < 9; i++) {
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const from = Phaser.Math.FloatBetween(6, 14);
      const to = from + Phaser.Math.FloatBetween(12, 26);
      burst
        .lineStyle(4, 0xffd54a, 1)
        .lineBetween(
          x + Math.cos(angle) * from,
          y + Math.sin(angle) * from,
          x + Math.cos(angle) * to,
          y + Math.sin(angle) * to,
        );
    }
    this.tweens.add({
      targets: burst,
      alpha: 0,
      duration: 220,
      onComplete: () => burst.destroy(),
    });
  }

  // The drawer spot only exists while the drawer is open.
  private availableSpots() {
    return SPOTS.filter(
      (spot) => !isDrawerSpot(spot.name) || this.drawerModel.open,
    );
  }

  // What's in a shut drawer can't be seen or grabbed.
  private showDrawerContents() {
    const open = this.drawerModel.open;
    for (const thing of this.things) {
      if (!isDrawerSpot(thing.restingOn)) continue;
      thing.setVisible(open);
      if (thing.input) thing.input.enabled = open;
    }
  }

  // Testing shortcuts (debug/shortcuts.ts): skip ahead to a point in the
  // procedure. Each closes any close-up first, so the result is visible.
  private runShortcut(key: string) {
    if (!this.shortcutsOn) return;
    this.closeBox();
    const spot = (name: string) => SPOTS.find((s) => s.name === name)!;

    if (key === "R") {
      // Start over from a fresh bench, keeping shortcuts on.
      this.scene.restart({ shortcutsOn: true });
      return;
    }

    if (key === "F") {
      this.gasValveModel.level = 2;
      this.gasValveModel.direction = 1;
      this.gasValve.drawHandle();
      this.burnerModel.lit = true;
    }

    if (key === "B") {
      this.beakerModel.level = 1;
      this.beaker.refresh();
      this.moveTo(this.beaker, spot("beaker-spot"));
    }

    if (key === "W") {
      // The plate already on the counter, or else the top of the stack.
      const plate =
        this.plates.find((p) => isCounterSpot(p.restingOn)) ?? this.plates[1];
      if (!isCounterSpot(plate.restingOn)) {
        this.moveTo(plate, spot("free-counter"));
      } else {
        // Fill the first column that still has an empty well.
        const cells = plate.model.cells;
        for (let column = 0; column < PLATE_COLUMNS; column++) {
          const wells = Array.from(
            { length: PLATE_ROWS },
            (_, row) => row * PLATE_COLUMNS + column,
          );
          if (wells.some((i) => !cells[i])) {
            for (const i of wells) cells[i] = wellOf(WATER);
            break;
          }
        }
        plate.refresh();
      }
    }

    console.log(`Shortcut ${key}`);
  }

  // Put a thing on a spot, even if it's currently in hand.
  private moveTo(thing: Carryable, spot: Spot) {
    if (this.held === thing) {
      this.held = null;
      this.spotHighlight.clear();
    }
    this.rest(thing, spot);
  }

  private rest(thing: Carryable, spot: Spot) {
    thing.restingOn = spot.name;
    // It may have been hidden in a closed drawer. showDrawerContents() hides
    // it again if it's going into one.
    thing.setVisible(true);
    if (thing.input) thing.input.enabled = true;
    // Tools are held tilted (Player & cursor); set down, they lie flat. The
    // striker keeps its own tilt.
    if (isTool(thing)) thing.setAngle(0);
    thing
      .setPosition(spot.x, spot.y)
      .setScale(depthScale(spot.y))
      .setDepth(spot.y);
  }

  // A soft glow under where the carried thing would land (SPEC.md →
  // Controls). Squashed into an ellipse so it lies flat on the surface.
  private highlight(spot: Spot) {
    const s = depthScale(spot.y);
    this.spotHighlight
      .clear()
      .fillStyle(HIGHLIGHT, 0.6)
      .fillEllipse(spot.x, spot.y, 180 * s, 40 * s)
      .lineStyle(4, INK, 0.7)
      .strokeEllipse(spot.x, spot.y, 180 * s, 40 * s);
  }
}
