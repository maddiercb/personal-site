import Phaser from "phaser";
import { drawPhStrip } from "../art/phStrip";
import { PhStripModel } from "../model/PhStripModel";

const LENGTH = 120;
const WIDTH = 16;
const LEFT = -LENGTH / 2;

// One pH test strip, lying flat: a thin white plastic strip with the
// indicator pad at its left end. (0, 0) is the middle of its base, like
// every object.
export class PhStrip extends Phaser.GameObjects.Container {
  // Thin, so it's held right at the pointer, like a splint.
  readonly holdOffset = WIDTH / 2;
  restingOn: string | null = null;

  private art: Phaser.GameObjects.Graphics;

  // A strip lifted out of a well brings its model (and so its reading) with
  // it; a fresh one from the box starts unused.
  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    readonly model = new PhStripModel(),
  ) {
    super(scene, x, y);

    this.art = scene.add.graphics();
    this.add(this.art);
    this.refresh();

    // Taller than the strip itself, so it isn't fiddly to click.
    this.setInteractive(
      new Phaser.Geom.Rectangle(LEFT, -WIDTH - 10, LENGTH, WIDTH + 20),
      Phaser.Geom.Rectangle.Contains,
    );

    scene.add.existing(this);
  }

  // Redraw to match the model.
  refresh() {
    this.art.clear();
    drawPhStrip(this.art, this.model, [LEFT, -WIDTH / 2], 0, LENGTH, WIDTH, 4);
  }

  // The middle of the pad in the scene, after position and scale: the part
  // that has to go in the liquid.
  tipPosition() {
    return {
      x: this.x + (LEFT + 12) * this.scaleX,
      y: this.y - (WIDTH / 2) * this.scaleY,
    };
  }

  // Move the strip so the middle of its far end (opposite the pad) lands
  // on (x, y), keeping its current angle and scale: holding it by the end,
  // so the hand doesn't cover the pad. Used to hold it up to the pH poster.
  placeEndAt(x: number, y: number) {
    const end = new Phaser.Math.Vector2(
      (-LEFT - 8) * this.scaleX,
      (-WIDTH / 2) * this.scaleY,
    ).rotate(this.rotation);
    this.setPosition(x - end.x, y - end.y);
  }
}
