import Phaser from "phaser";
import { ellipse, poly } from "../art/ink";
import { GLASS } from "../palette";

const LENGTH = 180;
const BULB_WIDTH = 44;
const BULB_HEIGHT = 26;

// A plastic transfer pipette, lying flat: a squeeze bulb on the right and a
// long thin stem tapering to the tip on the left. (0, 0) is the middle of its
// base, like every object.
export class Pipette extends Phaser.GameObjects.Container {
  readonly holdOffset = BULB_HEIGHT / 2;
  restingOn: string | null = null;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);

    const g = scene.add.graphics();
    const midY = -BULB_HEIGHT / 2;
    const left = -LENGTH / 2;
    const bulbX = LENGTH / 2 - BULB_WIDTH / 2;
    const neckX = bulbX - BULB_WIDTH / 2 + 4;

    // The stem: widest at the bulb, narrowing to a fine tip.
    poly(g, GLASS, [
      [neckX, midY - 6],
      [left + 30, midY - 4],
      [left, midY - 1.5],
      [left, midY + 1.5],
      [left + 30, midY + 4],
      [neckX, midY + 6],
    ], 4);
    ellipse(g, GLASS, bulbX, midY, BULB_WIDTH, BULB_HEIGHT, 5);
    this.add(g);

    // Taller than the stem: a few pixels high is too fiddly to click.
    this.setInteractive(
      new Phaser.Geom.Rectangle(left - 4, -BULB_HEIGHT - 8, LENGTH + 8, BULB_HEIGHT + 16),
      Phaser.Geom.Rectangle.Contains,
    );

    scene.add.existing(this);
  }
}
