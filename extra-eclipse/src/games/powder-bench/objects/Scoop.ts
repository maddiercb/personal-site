import Phaser from "phaser";
import { BOWL_X, drawScoop, SCOOP_BOWL_HEIGHT, SCOOP_LENGTH } from "../art/scoop";
import { ScoopModel } from "../model/ScoopModel";

const LEFT = -SCOOP_LENGTH / 2;

// A small steel lab scoop, lying flat (art/scoop.ts). (0, 0) is the middle
// of its base, like every object.
export class Scoop extends Phaser.GameObjects.Container {
  readonly holdOffset = SCOOP_BOWL_HEIGHT / 2;
  restingOn: string | null = null;
  readonly model = new ScoopModel();

  private art: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);

    this.art = scene.add.graphics();
    this.add(this.art);
    this.refresh();

    // Taller than the drawing, so the thin handle isn't fiddly to click.
    this.setInteractive(
      new Phaser.Geom.Rectangle(LEFT, -SCOOP_BOWL_HEIGHT - 8, SCOOP_LENGTH, SCOOP_BOWL_HEIGHT + 16),
      Phaser.Geom.Rectangle.Contains,
    );

    scene.add.existing(this);
  }

  // Redraw to match the model.
  refresh() {
    this.art.clear();
    drawScoop(this.art, 0, 0, this.model.contents, this.model.residue);
  }

  // The middle of the bowl in the scene, after position and scale: where
  // the powder tips out.
  bowlPosition() {
    return {
      x: this.x + (LEFT + BOWL_X) * this.scaleX,
      y: this.y - (SCOOP_BOWL_HEIGHT / 2) * this.scaleY,
    };
  }
}
