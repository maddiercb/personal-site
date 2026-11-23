import Phaser from "phaser";
import { INK, INK_WIDTH } from "../palette";

export const BEAKER_WIDTH = 110;
export const BEAKER_HEIGHT = 140;

// A Container groups several shapes so they move as one object. Every shape
// is drawn relative to the container's (x, y), which is the middle of the
// beaker's base, so x/y match a Spot directly.
export class Beaker extends Phaser.GameObjects.Container {
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);

    const glass = scene.add
      .rectangle(0, 0, BEAKER_WIDTH, BEAKER_HEIGHT, 0xe8f4f8)
      .setOrigin(0.5, 1)
      .setStrokeStyle(INK_WIDTH, INK);

    const rim = scene.add
      .rectangle(0, -BEAKER_HEIGHT, BEAKER_WIDTH + 16, 12, 0xe8f4f8)
      .setOrigin(0.5, 0.5)
      .setStrokeStyle(INK_WIDTH, INK);

    this.add([glass, rim]);

    // A Container isn't drawn until it's added to the scene's display list.
    scene.add.existing(this);
  }
}
