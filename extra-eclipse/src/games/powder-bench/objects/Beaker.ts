import Phaser from "phaser";
import { drawBeaker } from "../art/beaker";

export const BEAKER_WIDTH = 110;
export const BEAKER_HEIGHT = 140;

// A Container groups several shapes so they move as one object. Every shape
// is drawn relative to the container's (x, y), which is the middle of the
// beaker's base, so x/y match a Spot directly.
export class Beaker extends Phaser.GameObjects.Container {
  // How far below the pointer the base sits while carried: half a beaker, so
  // it's held by the middle.
  readonly holdOffset = BEAKER_HEIGHT / 2;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);

    const art = scene.add.graphics();
    drawBeaker(art, 0, 0, BEAKER_WIDTH, BEAKER_HEIGHT);
    this.add(art);

    // A Container has no size of its own, so it needs an explicit hit area.
    // Its coordinates are relative to the container's (0, 0), the middle of
    // the base, so the top-left corner is half a width left and a full
    // height up. It scales along with the container.
    this.setInteractive(
      new Phaser.Geom.Rectangle(
        -BEAKER_WIDTH / 2,
        -BEAKER_HEIGHT,
        BEAKER_WIDTH,
        BEAKER_HEIGHT,
      ),
      Phaser.Geom.Rectangle.Contains,
    );

    // A Container isn't drawn until it's added to the scene's display list.
    scene.add.existing(this);
  }
}
