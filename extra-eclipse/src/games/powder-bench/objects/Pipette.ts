import Phaser from "phaser";
import { ellipse } from "../art/ink";
import { PIPETTE_CAPACITY, PipetteModel } from "../model/PipetteModel";
import { GLASS, INK } from "../palette";
import { type Grip, HELD_ANGLE, localToScene, placePointAt } from "./held";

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

  // Redraw to match the model. The liquid sits at the tip end of the stem
  // and reaches up it by how much is left: the whole stem and a little
  // pool in the bulb when it's full, a quarter less with each drop.
  refresh() {
    const liquid = this.model.contents;
    const left = liquid ? this.model.drops / PIPETTE_CAPACITY : 0;
    const bulbX = LENGTH / 2 - BULB_WIDTH / 2;
    const neckX = bulbX - BULB_WIDTH / 2 + 4;

    this.art.clear();
    // The stem: widest at the bulb, narrowing to a fine tip. Glass first,
    // then the liquid from the tip up, then the outline over both.
    const stem = stemOutline(LEFT, neckX);
    this.art.fillStyle(GLASS, 1).fillPoints(stem, true);
    if (liquid && left > 0) {
      const top = LEFT + (neckX - LEFT) * left;
      this.art.fillStyle(liquid.color, 1).fillPoints(stemOutline(LEFT, top, neckX), true);
    }
    this.art.lineStyle(4, INK, 1).strokePoints(stem, true);

    ellipse(this.art, GLASS, bulbX, MID_Y, BULB_WIDTH, BULB_HEIGHT, 5);
    if (liquid && left === 1) {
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

  // Where the hand holds it: at its grip, along the stick.
  grip(): Grip {
    return { ...localToScene(this, LEFT + GRIP, MID_Y), angle: this.rotation };
  }

  // The very end of the tip in the scene, after position, scale and tilt:
  // where a drop comes out, and what touches a well in a close-up.
  tipPosition() {
    return localToScene(this, LEFT, MID_Y);
  }
}

// The stem's half-height at x: a fine tip at LEFT, widening to the neck.
function stemHalf(x: number, neckX: number) {
  const bend = LEFT + 30;
  if (x <= bend) return 1.5 + (2.5 * (x - LEFT)) / 30;
  return 4 + (2 * (x - bend)) / (neckX - bend);
}

// The stem's outline from `from` to `to` along its length, following its
// taper. The whole stem is LEFT to the neck.
function stemOutline(from: number, to: number, neckX = to) {
  const xs = [from, ...(from < LEFT + 30 && to > LEFT + 30 ? [LEFT + 30] : []), to];
  const upper = xs.map((x) => new Phaser.Math.Vector2(x, MID_Y - stemHalf(x, neckX)));
  const lower = xs.map((x) => new Phaser.Math.Vector2(x, MID_Y + stemHalf(x, neckX))).reverse();
  return [...upper, ...lower];
}
