import Phaser from "phaser";
import { drawBeaker } from "../art/beaker";
import type { BeakerModel } from "../model/BeakerModel";
import { type Grip, UPRIGHT_GRIP } from "./held";

export const BEAKER_WIDTH = 110;
export const BEAKER_HEIGHT = 140;

// A Container groups several shapes so they move as one object. Every shape
// is drawn relative to the container's (x, y), which is the middle of the
// beaker's base, so x/y match a Spot directly.
export class Beaker extends Phaser.GameObjects.Container {
  // How far below the pointer the base sits while carried: half a beaker, so
  // it's held by the middle.
  readonly holdOffset = BEAKER_HEIGHT / 2;

  // The spot it's resting on, or null while carried.
  restingOn: string | null = null;

  private art: Phaser.GameObjects.Graphics;
  private drawnLevel = -1;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    readonly model: BeakerModel,
  ) {
    super(scene, x, y);

    this.art = scene.add.graphics();
    this.add(this.art);
    this.refresh();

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

  // Where the hand holds it: around its right side, halfway up.
  grip(): Grip {
    return {
      x: this.x + (BEAKER_WIDTH / 2) * this.scaleX,
      y: this.y - (BEAKER_HEIGHT / 2) * this.scaleY,
      angle: UPRIGHT_GRIP,
    };
  }

  // Whether (x, y) in the scene is inside the beaker, at its current
  // position and scale.
  containsPoint(x: number, y: number) {
    const halfWidth = (BEAKER_WIDTH / 2) * this.scaleX;
    return (
      Math.abs(x - this.x) <= halfWidth &&
      y <= this.y &&
      y >= this.y - BEAKER_HEIGHT * this.scaleY
    );
  }

  // Redraw to match the model, but only when the water level has changed,
  // since this can be called every frame.
  refresh() {
    if (this.model.level === this.drawnLevel) return;
    this.drawnLevel = this.model.level;
    this.art.clear();
    drawBeaker(this.art, 0, 0, BEAKER_WIDTH, BEAKER_HEIGHT, this.model.level);
  }
}
