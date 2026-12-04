import Phaser from "phaser";
import { ellipse, poly, rect } from "../art/ink";
import { METAL, METAL_DARK } from "../palette";

const LENGTH = 170;
const HANDLE_HEIGHT = 8;
const SCOOP_LENGTH = 46;
const SCOOP_HEIGHT = 20;
const LEFT = -LENGTH / 2;

// A small steel lab scoop, lying flat: a long thin handle with a narrow,
// curved scoop at the left end. (0, 0) is the middle of its base, like
// every object.
export class Scoop extends Phaser.GameObjects.Container {
  readonly holdOffset = SCOOP_HEIGHT / 2;
  restingOn: string | null = null;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);

    const art = scene.add.graphics();
    const mid = -SCOOP_HEIGHT / 2;
    rect(art, METAL, LEFT + SCOOP_LENGTH - 6, mid - HANDLE_HEIGHT / 2, LENGTH - SCOOP_LENGTH + 6, HANDLE_HEIGHT, 4);
    // The scoop: a long rounded bowl, with its hollow shown darker.
    poly(art, METAL, [
      [LEFT + 6, mid - SCOOP_HEIGHT / 2 + 3],
      [LEFT + SCOOP_LENGTH, mid - 5],
      [LEFT + SCOOP_LENGTH, mid + 5],
      [LEFT + 6, mid + SCOOP_HEIGHT / 2 - 3],
      [LEFT, mid],
    ], 4);
    ellipse(art, METAL_DARK, LEFT + SCOOP_LENGTH / 2 - 2, mid, SCOOP_LENGTH - 18, SCOOP_HEIGHT - 10, 2);
    this.add(art);

    // Taller than the drawing, so the thin handle isn't fiddly to click.
    this.setInteractive(
      new Phaser.Geom.Rectangle(LEFT, -SCOOP_HEIGHT - 8, LENGTH, SCOOP_HEIGHT + 16),
      Phaser.Geom.Rectangle.Contains,
    );

    scene.add.existing(this);
  }
}
