import Phaser from "phaser";
import { drawFixtures } from "../art/fixtures";
import { drawRoom } from "../art/room";
import cursorUrl from "../assets/cursor.svg?url";
import { SPOTS, depthScale, nearestSpot, type Spot } from "../layout";
import { Beaker, BEAKER_HEIGHT, BEAKER_WIDTH } from "../objects/Beaker";
import { HIGHLIGHT, INK } from "../palette";

// Draw order. Objects resting on the bench use their base y as their depth,
// so whatever sits nearer the front draws over whatever sits behind it.
const BENCH_DEPTH = 0;
const SPOT_HIGHLIGHT_DEPTH = 1;
const CARRIED_DEPTH = 10_000;

export class BenchScene extends Phaser.Scene {
  private beaker!: Beaker;
  private spotHighlight!: Phaser.GameObjects.Graphics;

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
