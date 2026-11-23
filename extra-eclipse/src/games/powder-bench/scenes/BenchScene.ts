import Phaser from "phaser";
import cursorUrl from "../assets/cursor.svg?url";
import { BANDS, GAME_WIDTH, SPOTS } from "../layout";
import { Beaker } from "../objects/Beaker";
import { GRAYBOX, INK, INK_WIDTH } from "../palette";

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

    // ── Phase 2: pick up, carry, set down ──────────────────────────────
    // Yours to write. PHASE-2.md walks through the Phaser ideas behind each
    // step, and the gotcha waiting in step 4.
    //
    // TODO(maddie) 1. Make the beaker clickable.
    // TODO(maddie) 2. Click the beaker while holding nothing → pick it up.
    // TODO(maddie) 3. While holding it, the beaker follows the pointer.
    // TODO(maddie) 4. Click anywhere while holding it → set it down on the
    //                 nearest spot (nearestSpot() in layout.ts).
  }
}
