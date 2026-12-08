import Phaser from "phaser";
import { drawDropper } from "../art/dropper";
import { HCL } from "../data/liquids";
import { DROPPER_CAPACITY, DropperModel } from "../model/DropperModel";
import { type Grip, UPRIGHT_GRIP } from "./held";

// The HCl bottle's glass dropper, held upright, tip down. (0, 0) is the very
// end of the tip: that's its base, since it stands on it.
//
// It only ever lives in your hand or in its bottle, so it has no click area
// of its own: the bottle's click takes it out and puts it back.
export class Dropper extends Phaser.GameObjects.Container {
  // Held by the glass, a little above the tip, so the pointer doesn't hide
  // where the drop lands.
  readonly holdOffset = 36;
  restingOn: string | null = null;
  readonly model = new DropperModel();

  private art: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    this.art = scene.add.graphics();
    this.add(this.art);
    this.refresh();
    scene.add.existing(this);
  }

  // Redraw to match the model: full, half full, or empty.
  refresh() {
    this.art.clear();
    drawDropper(this.art, 0, 0, this.model.drops / DROPPER_CAPACITY, HCL.color);
  }

  // Where the hand holds it: by the glass, a little above the tip.
  grip(): Grip {
    return { x: this.x, y: this.y - this.holdOffset * this.scaleY, angle: UPRIGHT_GRIP };
  }

  // Where a drop comes out, in the scene.
  tipPosition() {
    return { x: this.x, y: this.y };
  }
}
