import Phaser from "phaser";
import { ellipse, rect, type Pt } from "../art/ink";
import { FLINT, GLASS, INK, METAL, METAL_DARK } from "../palette";

// Sized to read clearly next to the beaker and splints.
const LENGTH = 170;
const MID_Y = -24; // the striker's center line, above its base
const ARM_GAP = 13; // each arm's distance from the center line
const LOOP_RADIUS = 14;
const CUP_RADIUS = 18;

// Thin steel wire: a narrow ink stroke with a narrower metal stroke on top.
// Thinner than tube() from ink.ts, which is sized for pipes and hoses.
function wire(g: Phaser.GameObjects.Graphics, pts: Pt[]) {
  const points = pts.map(([x, y]) => new Phaser.Math.Vector2(x, y));
  g.lineStyle(8, INK, 1).strokePoints(points, false);
  g.fillStyle(INK, 1);
  for (const [x, y] of pts) g.fillCircle(x, y, 4);
  g.lineStyle(4, METAL, 1).strokePoints(points, false);
  g.fillStyle(METAL, 1);
  for (const [x, y] of pts) g.fillCircle(x, y, 2);
}

// A flint striker, lying flat, after the classic lab one: a springy wire
// loop like a long safety pin, coiled into a ring at the right end. Each arm
// has a small kink toward the middle where your fingers squeeze. At the left
// is a round cup with the flint on a post across it; squeezing scrapes the
// flint against the cup and throws sparks. (0, 0) is the middle of its base,
// like every object.
export class Striker extends Phaser.GameObjects.Container {
  readonly holdOffset = -MID_Y;
  restingOn: string | null = null;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);

    const g = scene.add.graphics();
    const left = -LENGTH / 2;
    const right = LENGTH / 2;
    const cupX = left + CUP_RADIUS;
    const loopX = right - LOOP_RADIUS;
    const kinkX = left + LENGTH * 0.4;

    // The cup, seen from above: a rim and its shallow inside.
    ellipse(g, METAL, cupX, MID_Y, CUP_RADIUS * 2, CUP_RADIUS * 2, 3);
    ellipse(g, GLASS, cupX, MID_Y, CUP_RADIUS * 1.3, CUP_RADIUS * 1.3, 2);

    // The two arms, mirrored above and below the center line, each with its
    // squeeze kink, running from the cup into the ring.
    for (const side of [-1, 1]) {
      const armY = MID_Y + side * ARM_GAP;
      wire(g, [
        [cupX + 4, MID_Y + side * (CUP_RADIUS - 4)],
        [cupX + 14, armY],
        [kinkX - 8, armY],
        [kinkX, MID_Y + side * (ARM_GAP - 7)],
        [kinkX + 8, armY],
        [loopX - 6, MID_Y + side * (LOOP_RADIUS - 2)],
      ]);
    }

    // The coiled spring at the end.
    g.lineStyle(8, INK, 1).strokeCircle(loopX, MID_Y, LOOP_RADIUS);
    g.lineStyle(4, METAL, 1).strokeCircle(loopX, MID_Y, LOOP_RADIUS);

    // The flint on its post, across the cup.
    rect(g, METAL_DARK, cupX - 4, MID_Y - CUP_RADIUS + 2, 8, CUP_RADIUS * 2 - 4, 2);
    rect(g, FLINT, cupX - 6, MID_Y - 5, 12, 10, 2);

    this.add(g);

    this.setInteractive(
      new Phaser.Geom.Rectangle(
        left - 6,
        MID_Y - CUP_RADIUS - 8,
        LENGTH + 12,
        CUP_RADIUS * 2 + 16,
      ),
      Phaser.Geom.Rectangle.Contains,
    );

    scene.add.existing(this);
  }
}
