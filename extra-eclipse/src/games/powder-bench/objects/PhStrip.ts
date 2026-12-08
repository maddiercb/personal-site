import Phaser from "phaser";
import { drawPhStrip } from "../art/phStrip";
import { PhStripModel } from "../model/PhStripModel";
import { type Grip, HELD_ANGLE, localToScene, placePointAt } from "./held";

const LENGTH = 120;
const WIDTH = 16;
const LEFT = -LENGTH / 2;
// Where it's held, from the pad end: just past the pad.
const GRIP = 50;

// One pH test strip, lying flat: a thin white plastic strip with the
// indicator pad at its left end. (0, 0) is the middle of its base, like
// every object.
export class PhStrip extends Phaser.GameObjects.Container {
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

  // Carried: tilted, held at its grip, with the grip at (x, y).
  holdAt(x: number, y: number) {
    this.setAngle(HELD_ANGLE);
    placePointAt(this, LEFT + GRIP, -WIDTH / 2, x, y);
  }

  // Where the hand holds it: at its grip, along the stick.
  grip(): Grip {
    return { ...localToScene(this, LEFT + GRIP, -WIDTH / 2), angle: this.rotation };
  }

  // Held up to the poster it's held by its far end instead (placeEndAt).
  endGrip(): Grip {
    return { ...localToScene(this, -LEFT - 8, -WIDTH / 2), angle: this.rotation };
  }

  // The middle of the pad in the scene, after position, scale and tilt:
  // the part that has to go in the liquid, and what touches a well in a
  // close-up.
  tipPosition() {
    return localToScene(this, LEFT + 12, -WIDTH / 2);
  }

  // Move the strip so the middle of its far end (opposite the pad) lands
  // on (x, y), keeping its current angle and scale: holding it by the end,
  // so the hand doesn't cover the pad. Used to hold it up to the pH poster.
  placeEndAt(x: number, y: number) {
    placePointAt(this, -LEFT - 8, -WIDTH / 2, x, y);
  }
}
