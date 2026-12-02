import Phaser from "phaser";
import { ellipse, roundRect } from "../art/ink";

const WIDTH = 190;
const HEIGHT = 80;
const ROWS = 2;
const COLUMNS = 6;
const WELL_RADIUS = 10;

const PORCELAIN = 0xf7f7f4;
const WELL = 0xe1e5e8;

// A spot plate: a flat white plate with two rows of shallow wells, for small
// tests like pH. Seen from above, lying flat. (0, 0) is the middle of its
// near edge, like every object's base.
export class WellPlate extends Phaser.GameObjects.Container {
  readonly holdOffset = HEIGHT / 2;
  restingOn: string | null = null;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);

    const g = scene.add.graphics();
    roundRect(g, PORCELAIN, -WIDTH / 2, -HEIGHT, WIDTH, HEIGHT, 14, 5);

    const spacingX = WIDTH / COLUMNS;
    const spacingY = HEIGHT / ROWS;
    for (let row = 0; row < ROWS; row++) {
      for (let column = 0; column < COLUMNS; column++) {
        ellipse(
          g,
          WELL,
          -WIDTH / 2 + spacingX * (column + 0.5),
          -HEIGHT + spacingY * (row + 0.5),
          WELL_RADIUS * 2,
          WELL_RADIUS * 2,
          3,
        );
      }
    }
    this.add(g);

    this.setInteractive(
      new Phaser.Geom.Rectangle(-WIDTH / 2, -HEIGHT, WIDTH, HEIGHT),
      Phaser.Geom.Rectangle.Contains,
    );

    scene.add.existing(this);
  }
}
