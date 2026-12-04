import Phaser from "phaser";
import {
  cellCenter,
  cellRadius,
  drawPlate,
  PLATE_HEIGHT,
  PLATE_WIDTH,
  type WellBlend,
} from "../art/plate";
import type { WellPlateModel } from "../model/WellPlateModel";

const ZOOM = 4;

// The spot plate blown up to fill the middle of the screen, like the open
// sample box: the bench's close-up for working with its wells. Centered on
// its (x, y). It draws a plate's model; clicks are handled by the scene.
export class PlateCloseUp extends Phaser.GameObjects.Container {
  private art: Phaser.GameObjects.Graphics;
  private left = (-PLATE_WIDTH * ZOOM) / 2;
  private top = (-PLATE_HEIGHT * ZOOM) / 2;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    private model: WellPlateModel,
  ) {
    super(scene, x, y);
    this.art = scene.add.graphics();
    this.add(this.art);
    this.refresh();

    this.setInteractive(
      new Phaser.Geom.Rectangle(this.left, this.top, PLATE_WIDTH * ZOOM, PLATE_HEIGHT * ZOOM),
      Phaser.Geom.Rectangle.Contains,
    );

    scene.add.existing(this);
  }

  // Redraw to match the model. `blend` shows one well mid-stir.
  refresh(blend?: WellBlend) {
    this.art.clear();
    drawPlate(this.art, this.left, this.top, ZOOM, this.model.cells, blend);
  }

  // The center of well `i` in the scene.
  cellPosition(i: number) {
    const c = cellCenter(i, ZOOM);
    return { x: this.x + this.left + c.x, y: this.y + this.top + c.y };
  }

  // Which well is at a point in the scene, or -1 for none (the plate's rim,
  // or off the plate).
  cellAt(x: number, y: number) {
    const r = cellRadius(ZOOM);
    for (let i = 0; i < this.model.cells.length; i++) {
      const c = cellCenter(i, ZOOM);
      const cx = this.x + this.left + c.x;
      const cy = this.y + this.top + c.y;
      if (Math.hypot(x - cx, y - cy) <= r) return i;
    }
    return -1;
  }
}
