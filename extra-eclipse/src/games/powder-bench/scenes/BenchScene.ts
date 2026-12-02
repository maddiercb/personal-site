import Phaser from "phaser";
import { drawFixtures } from "../art/fixtures";
import { drawRoom } from "../art/room";
import cursorUrl from "../assets/cursor.svg?url";
import { SCIOLY_SAMPLES } from "../data/samples";
import {
  GAME_HEIGHT,
  GAME_WIDTH,
  SCIOLY_BOX,
  SPOTS,
  depthScale,
  nearestSpot,
  type Spot,
} from "../layout";
import { FaucetModel } from "../model/FaucetModel";
import { Beaker, BEAKER_HEIGHT, BEAKER_WIDTH } from "../objects/Beaker";
import { Faucet } from "../objects/Faucet";
import { SampleTray } from "../objects/SampleTray";
import { BOX_SCIOLY, HIGHLIGHT, INK } from "../palette";

// Draw order. Objects resting on the bench use their base y as their depth,
// so whatever sits nearer the front draws over whatever sits behind it.
const BENCH_DEPTH = 0;
const SPOT_HIGHLIGHT_DEPTH = 1;
const CARRIED_DEPTH = 10_000;
const TRAY_DEPTH = 20_000;

export class BenchScene extends Phaser.Scene {
  private beaker!: Beaker;
  private spotHighlight!: Phaser.GameObjects.Graphics;

  // Game state, separate from the drawings (see model/).
  readonly faucetModel = new FaucetModel();

  // The open sample box and the dimmed bench behind it, while one is open.
  private openBox: Phaser.GameObjects.GameObject[] = [];

  // What's being carried right now, or null for nothing.
  private held: Beaker | null = null;

  constructor() {
    super("bench");
  }

  create() {
    const bench = this.add.graphics().setDepth(BENCH_DEPTH);
    drawRoom(bench);
    drawFixtures(this, bench);

    this.spotHighlight = this.add.graphics().setDepth(SPOT_HIGHLIGHT_DEPTH);

    // Vite inlines small files as data: URLs that contain quotes, which make
    // an unquoted url() invalid CSS, and the browser silently ignores it.
    this.input.setDefaultCursor(`url("${cursorUrl}") 16 16, auto`);

    this.beaker = new Beaker(this, 0, 0);
    this.rest(this.beaker, SPOTS[0]);

    // The box is part of the static bench drawing, so an invisible Zone over
    // it is what catches the click. The Colors box gets the same treatment
    // once its samples exist.
    this.add
      .zone(SCIOLY_BOX.x, SCIOLY_BOX.y, SCIOLY_BOX.width, SCIOLY_BOX.height)
      .setOrigin(0, 0)
      .setInteractive()
      .on("pointerdown", () => {
        // Holding something: let the click fall through and set it down.
        if (this.held) return;
        this.openSciolyBox();
      });

    this.input.keyboard?.on("keydown-ESC", () => this.closeBox());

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

    // A Container has no size of its own, so it needs an explicit hit area.
    // Its coordinates are relative to the container's (0, 0), the middle of
    // the beaker's base, so the top-left corner is half a width left and a
    // full height up. It scales along with the container.
    this.beaker.setInteractive(
      new Phaser.Geom.Rectangle(
        -BEAKER_WIDTH / 2,
        -BEAKER_HEIGHT,
        BEAKER_WIDTH,
        BEAKER_HEIGHT,
      ),
      Phaser.Geom.Rectangle.Contains,
    );

    this.beaker.on(
      "pointerdown",
      (
        pointer: Phaser.Input.Pointer,
        _localX: number,
        _localY: number,
        event: Phaser.Types.Input.EventData,
      ) => {
        if (this.held) return;
        this.pickUp(this.beaker, pointer);
        // The same click would otherwise reach the scene's pointerdown below
        // and set the beaker straight back down.
        event.stopPropagation();
      },
    );

    this.input.on("pointermove", (pointer: Phaser.Input.Pointer) =>
      this.carry(pointer),
    );

    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      if (this.held) this.setDown(pointer);
    });
  }

  // Interim (SPEC.md → D): clicking the box opens it straight into a close-up
  // of its wells. Pulling it out onto the work spot comes later.
  private openSciolyBox() {
    if (this.openBox.length) return;

    // Dims the bench, and because it's interactive and on top, it soaks up
    // clicks so nothing on the bench reacts while the box is open. Clicking
    // it closes the box.
    const backdrop = this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, INK, 0.5)
      .setOrigin(0, 0)
      .setDepth(TRAY_DEPTH)
      .setInteractive()
      .on("pointerdown", () => this.closeBox());

    const tray = new SampleTray(
      this,
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2 + 40,
      SCIOLY_SAMPLES,
      "SCIOLY",
      BOX_SCIOLY,
      (sample) => console.log(sample.name),
    ).setDepth(TRAY_DEPTH + 1);

    this.openBox = [backdrop, tray];
  }

  private closeBox() {
    for (const thing of this.openBox) thing.destroy();
    this.openBox = [];
  }

  private pickUp(beaker: Beaker, pointer: Phaser.Input.Pointer) {
    this.held = beaker;
    beaker.setDepth(CARRIED_DEPTH);
    this.carry(pointer);
  }

  private carry(pointer: Phaser.Input.Pointer) {
    if (!this.held) return;

    // worldX/worldY are already in the 1920×1080 game space, whatever size
    // the canvas is on screen. The beaker's position is its base, so shift it
    // down half a beaker to hold it by the middle.
    const scale = depthScale(pointer.worldY);
    this.held
      .setScale(scale)
      .setPosition(
        pointer.worldX,
        pointer.worldY + (BEAKER_HEIGHT * scale) / 2,
      );

    this.highlight(nearestSpot(pointer.worldX, pointer.worldY));
  }

  private setDown(pointer: Phaser.Input.Pointer) {
    if (!this.held) return;
    this.rest(this.held, nearestSpot(pointer.worldX, pointer.worldY));
    this.held = null;
    this.spotHighlight.clear();
  }

  private rest(beaker: Beaker, spot: Spot) {
    beaker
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
