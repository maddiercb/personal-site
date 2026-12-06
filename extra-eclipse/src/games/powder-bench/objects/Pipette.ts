import Phaser from "phaser";
import { ellipse, poly } from "../art/ink";
import { PipetteModel } from "../model/PipetteModel";
import { GLASS } from "../palette";
import { HELD_ANGLE, localToScene, placePointAt } from "./held";

const LENGTH = 180;
const BULB_WIDTH = 44;
const BULB_HEIGHT = 26;
const MID_Y = -BULB_HEIGHT / 2;
const LEFT = -LENGTH / 2;
// Where it's held, from the tip: partway up the stem.
const GRIP = 80;

// A plastic transfer pipette, lying flat: a squeeze bulb on the right and a
// long thin stem tapering to the tip on the left. (0, 0) is the middle of its
// base, like every object.
export class Pipette extends Phaser.GameObjects.Container {
  restingOn: string | null = null;
  readonly model = new PipetteModel();

  private art: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);

    this.art = scene.add.graphics();
    this.add(this.art);
    this.refresh();

    // Taller than the stem: a few pixels high is too fiddly to click.
    this.setInteractive(
      new Phaser.Geom.Rectangle(LEFT - 4, -BULB_HEIGHT - 8, LENGTH + 8, BULB_HEIGHT + 16),
      Phaser.Geom.Rectangle.Contains,
    );

    scene.add.existing(this);
  }

  // Redraw to match the model. A filled pipette shows its liquid in the stem
  // and the bottom of the bulb.
  refresh() {
    const liquid = this.model.contents;
    const bulbX = LENGTH / 2 - BULB_WIDTH / 2;
    const neckX = bulbX - BULB_WIDTH / 2 + 4;

    this.art.clear();
    // The stem: widest at the bulb, narrowing to a fine tip.
    poly(this.art, liquid?.color ?? GLASS, [
      [neckX, MID_Y - 6],
      [LEFT + 30, MID_Y - 4],
      [LEFT, MID_Y - 1.5],
      [LEFT, MID_Y + 1.5],
      [LEFT + 30, MID_Y + 4],
      [neckX, MID_Y + 6],
    ], 4);
    ellipse(this.art, GLASS, bulbX, MID_Y, BULB_WIDTH, BULB_HEIGHT, 5);
    if (liquid) {
      this.art
        .fillStyle(liquid.color, 1)
        .fillEllipse(bulbX, MID_Y + 5, BULB_WIDTH - 14, BULB_HEIGHT / 2 - 2);
    }
  }

  // Carried: tilted, held at its grip, with the grip at (x, y).
  holdAt(x: number, y: number) {
    this.setAngle(HELD_ANGLE);
    placePointAt(this, LEFT + GRIP, MID_Y, x, y);
  }

  // The very end of the tip in the scene, after position, scale and tilt:
  // where a drop comes out, and what touches a well in a close-up.
  tipPosition() {
    return localToScene(this, LEFT, MID_Y);
  }
}
