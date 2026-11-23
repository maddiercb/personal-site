import Phaser from "phaser";
import { BANDS, GAME_WIDTH } from "../layout";
import { GRAYBOX, INK, INK_WIDTH } from "../palette";

export class BenchScene extends Phaser.Scene {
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
  }
}
