import Phaser from "phaser";
import { drawClawBack, drawClawFront } from "../art/claw";
import type { Grip } from "./held";

// The hand holding whatever's in hand (art/claw.ts). Two layers, one just
// behind the held thing and one just in front, moved to its grip every
// frame. Drawn once; placing it only moves, turns and scales them.
export class Claw {
  private back: Phaser.GameObjects.Graphics;
  private front: Phaser.GameObjects.Graphics;

  // `depth` is the held thing's depth: the layers go either side of it.
  constructor(scene: Phaser.Scene, depth: number) {
    this.back = scene.add.graphics().setDepth(depth - 1);
    this.front = scene.add.graphics().setDepth(depth + 1);
    drawClawBack(this.back);
    drawClawFront(this.front);
    this.hide();
  }

  // Hold at `grip`, sized to match the held thing's `scale`.
  place(grip: Grip, scale: number) {
    for (const layer of [this.back, this.front]) {
      layer.setPosition(grip.x, grip.y).setRotation(grip.angle).setScale(scale).setVisible(true);
    }
  }

  hide() {
    this.back.setVisible(false);
    this.front.setVisible(false);
  }
}
