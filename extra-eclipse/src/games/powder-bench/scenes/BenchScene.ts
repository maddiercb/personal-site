import Phaser from "phaser";
import cursorUrl from "../assets/cursor.svg?url";
import { BANDS, GAME_WIDTH, SPOTS, nearestSpot } from "../layout";
import { Beaker, BEAKER_HEIGHT, BEAKER_WIDTH } from "../objects/Beaker";
import { GRAYBOX, INK, INK_WIDTH } from "../palette";

// Anything carried draws above everything else on the bench.
const CARRIED_DEPTH = 100;

export class BenchScene extends Phaser.Scene {
  private beaker!: Beaker;

  // What's being carried right now, or null for nothing.
  private held: Beaker | null = null;

  constructor() {
    super("bench");
  }

  create() {
    for (const band of BANDS) {
      this.add
        .rectangle(0, band.y, GAME_WIDTH, band.height, GRAYBOX[band.name])
        // Rectangles are positioned by their center unless told otherwise.
        .setOrigin(0, 0)
        .setStrokeStyle(INK_WIDTH, INK);
    }

    // Faint marks where things can be set down. Graybox only.
    for (const spot of SPOTS) {
      this.add.rectangle(spot.x, spot.y, 150, 8, INK, 0.2);
    }

    // Vite inlines small files as data: URLs that contain quotes, which make
    // an unquoted url() invalid CSS, and the browser silently ignores it.
    this.input.setDefaultCursor(`url("${cursorUrl}") 16 16, auto`);

    this.beaker = new Beaker(this, SPOTS[0].x, SPOTS[0].y);

    // A Container has no size of its own, so it needs an explicit hit area.
    // Its coordinates are relative to the container's (0, 0), the middle of
    // the beaker's base, so the top-left corner is half a width left and a
    // full height up.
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
        _pointer: Phaser.Input.Pointer,
        _localX: number,
        _localY: number,
        event: Phaser.Types.Input.EventData,
      ) => {
        if (this.held) return;
        this.pickUp(this.beaker);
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

  private pickUp(beaker: Beaker) {
    this.held = beaker;
    beaker.setDepth(CARRIED_DEPTH);
  }

  private carry(pointer: Phaser.Input.Pointer) {
    // worldX/worldY are already in the 1920×1080 game space, whatever size
    // the canvas is on screen. The beaker's position is its base, so shift it
    // down half a beaker to hold it by the middle.
    this.held?.setPosition(pointer.worldX, pointer.worldY + BEAKER_HEIGHT / 2);
  }

  private setDown(pointer: Phaser.Input.Pointer) {
    if (!this.held) return;
    const spot = nearestSpot(pointer.worldX, pointer.worldY);
    this.held.setPosition(spot.x, spot.y).setDepth(0);
    this.held = null;
  }
}
