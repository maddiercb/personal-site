import Phaser from "phaser";
import { type Grip, UPRIGHT_GRIP } from "./held";
import { drawFizzing, type FizzingWell } from "../art/fizz";
import { drawPlate, PLATE_HEIGHT, PLATE_WIDTH } from "../art/plate";
import { WellPlateModel } from "../model/WellPlateModel";

// A spot plate: a flat white plate with two rows of shallow wells, for small
// tests like pH. Seen from above, lying flat. (0, 0) is the middle of its
// near edge, like every object's base.
export class WellPlate extends Phaser.GameObjects.Container {
  readonly holdOffset = PLATE_HEIGHT / 2;
  restingOn: string | null = null;
  readonly model = new WellPlateModel();

  private art: Phaser.GameObjects.Graphics;
  // Bubbles, redrawn every frame while a well fizzes: on top of the plate.
  private fizzArt: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);

    this.art = scene.add.graphics();
    this.add(this.art);
    this.fizzArt = scene.add.graphics();
    this.add(this.fizzArt);
    this.refresh();

    this.setInteractive(
      new Phaser.Geom.Rectangle(-PLATE_WIDTH / 2, -PLATE_HEIGHT, PLATE_WIDTH, PLATE_HEIGHT),
      Phaser.Geom.Rectangle.Contains,
    );

    scene.add.existing(this);
  }

  // Redraw to match the model. Call after changing it.
  refresh() {
    this.art.clear();
    drawPlate(this.art, -PLATE_WIDTH / 2, -PLATE_HEIGHT, 1, this.model);
  }

  // Where the hand holds it: by its right rim, halfway up.
  grip(): Grip {
    return {
      x: this.x + (PLATE_WIDTH / 2) * this.scaleX,
      y: this.y - (PLATE_HEIGHT / 2) * this.scaleY,
      angle: UPRIGHT_GRIP,
    };
  }

  // Draw the wells that are fizzing right now (or none, to clear them).
  drawFizz(wells: FizzingWell[], still: boolean) {
    drawFizzing(this.fizzArt, -PLATE_WIDTH / 2, -PLATE_HEIGHT, 1, wells, still);
  }
}
