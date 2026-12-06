import Phaser from "phaser";
import { drawFizzing, type FizzingWell } from "../art/fizz";
import {
  cellCenter,
  cellRadius,
  drawPlate,
  PLATE_HEIGHT,
  stripBounds,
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
  // Bubbles, redrawn every frame while a well fizzes: on top of the plate.
  private fizzArt: Phaser.GameObjects.Graphics;
  private left = (-PLATE_WIDTH * ZOOM) / 2;
  private top = (-PLATE_HEIGHT * ZOOM) / 2;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    readonly model: WellPlateModel,
  ) {
    super(scene, x, y);
    this.art = scene.add.graphics();
    this.add(this.art);
    this.fizzArt = scene.add.graphics();
    this.add(this.fizzArt);
    this.refresh();

    // Taller than the plate: strips standing in the back row stick up past
    // its far edge, and they need to be clickable too. onPlate() tells the
    // two apart.
    const above = stripBounds(0, ZOOM).top;
    this.setInteractive(
      new Phaser.Geom.Rectangle(this.left, this.top + above, PLATE_WIDTH * ZOOM, PLATE_HEIGHT * ZOOM - above),
      Phaser.Geom.Rectangle.Contains,
    );

    scene.add.existing(this);
  }

  // Redraw to match the model. `blend` shows one well mid-stir.
  refresh(blend?: WellBlend) {
    this.art.clear();
    drawPlate(this.art, this.left, this.top, ZOOM, this.model, blend);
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

  // Whether a point in the scene is on the plate itself.
  onPlate(x: number, y: number) {
    const localX = x - this.x - this.left;
    const localY = y - this.y - this.top;
    return localX >= 0 && localX <= PLATE_WIDTH * ZOOM && localY >= 0 && localY <= PLATE_HEIGHT * ZOOM;
  }

  // Which well's pH strip is at a point in the scene, or -1 for none. Front
  // row first: its strips are drawn over the back row's.
  stripAt(x: number, y: number) {
    const cells = this.model.strips.map((_, i) => i).reverse();
    for (const i of cells) {
      if (!this.model.strips[i]) continue;
      const bounds = stripBounds(i, ZOOM);
      if (bounds.contains(x - this.x - this.left, y - this.y - this.top)) return i;
    }
    return -1;
  }

  // Draw the wells that are fizzing right now (or none, to clear them).
  drawFizz(wells: FizzingWell[], still: boolean) {
    drawFizzing(this.fizzArt, this.left, this.top, ZOOM, wells, still);
  }
}
