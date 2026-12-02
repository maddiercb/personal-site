import Phaser from "phaser";
import { ellipse, rect, tube } from "../art/ink";
import { FLINT, METAL, METAL_DARK } from "../palette";

const LENGTH = 120;
const SPREAD = 26;

// A flint striker, lying flat: two springy steel arms joined at the right
// end. The left ends carry a cup on the top arm and a flint on the bottom
// one; squeezing the arms scrapes the flint across the cup and throws
// sparks. (0, 0) is the middle of its base, like every object.
export class Striker extends Phaser.GameObjects.Container {
  readonly holdOffset = SPREAD / 2;
  restingOn: string | null = null;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);

    const g = scene.add.graphics();
    const left = -LENGTH / 2;
    const right = LENGTH / 2;
    const top = -SPREAD - 4;
    const bottom = -4;

    tube(g, METAL, [[right, (top + bottom) / 2], [left + 14, top]], 6);
    tube(g, METAL, [[right, (top + bottom) / 2], [left + 14, bottom]], 6);
    ellipse(g, METAL_DARK, right, (top + bottom) / 2, 14, 14, 3);
    // The cup the flint scrapes against.
    ellipse(g, METAL_DARK, left + 10, top, 22, 16, 3);
    // The flint, a little block in a holder.
    rect(g, FLINT, left, bottom - 6, 18, 12, 3);
    this.add(g);

    this.setInteractive(
      new Phaser.Geom.Rectangle(left - 12, top - 14, LENGTH + 24, SPREAD + 28),
      Phaser.Geom.Rectangle.Contains,
    );

    scene.add.existing(this);
  }
}
