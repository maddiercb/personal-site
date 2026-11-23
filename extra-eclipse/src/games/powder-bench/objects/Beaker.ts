import Phaser from "phaser";
import { drawBeaker } from "../art/beaker";

export const BEAKER_WIDTH = 110;
export const BEAKER_HEIGHT = 140;

// A Container groups several shapes so they move as one object. Every shape
// is drawn relative to the container's (x, y), which is the middle of the
// beaker's base, so x/y match a Spot directly.
export class Beaker extends Phaser.GameObjects.Container {
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);

    const art = scene.add.graphics();
    drawBeaker(art, 0, 0, BEAKER_WIDTH, BEAKER_HEIGHT);
    this.add(art);

    // A Container isn't drawn until it's added to the scene's display list.
    scene.add.existing(this);
  }
}
