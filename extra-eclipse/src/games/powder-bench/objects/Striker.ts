import Phaser from "phaser";
import { ellipse, rect, type Pt } from "../art/ink";
import { FLINT, GLASS, INK, METAL, METAL_DARK } from "../palette";
import { type Grip, localToScene } from "./held";

const LENGTH = 210;
const ARM_GAP = 16; // each arm's distance from the center line
const LOOP_RADIUS = 17;
const CUP_RADIUS = 22;

// Tilted clockwise so the cup end points up and left, toward the burner's
// mouth when you hold it beside the burner.
const TILT_DEGREES = 35;

const CUP_X = -LENGTH / 2 + CUP_RADIUS;
// Where the arms kink: where your fingers squeeze.
const KINK_X = -LENGTH / 2 + LENGTH * 0.4;

// Thin steel wire: a narrow ink stroke with a narrower metal stroke on top.
// Thinner than tube() from ink.ts, which is sized for pipes and hoses.
function wire(g: Phaser.GameObjects.Graphics, pts: Pt[]) {
  const points = pts.map(([x, y]) => new Phaser.Math.Vector2(x, y));
  g.lineStyle(9, INK, 1).strokePoints(points, false);
  g.fillStyle(INK, 1);
  for (const [x, y] of pts) g.fillCircle(x, y, 4.5);
  g.lineStyle(5, METAL, 1).strokePoints(points, false);
  g.fillStyle(METAL, 1);
  for (const [x, y] of pts) g.fillCircle(x, y, 2.5);
}

// A flint striker, after the classic lab one: a springy wire loop like a
// long safety pin, coiled into a ring at one end. Each arm has a small kink
// where your fingers squeeze. At the other end is a round cup with the flint
// on a post across it; squeezing scrapes the flint against the cup and throws
// sparks.
//
// Unlike the other objects, its (0, 0) is its middle rather than its base:
// it's tilted, and turning around the middle keeps it inside the drawer.
export class Striker extends Phaser.GameObjects.Container {
  readonly holdOffset = 0;
  restingOn: string | null = null;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);

    const g = scene.add.graphics();
    const right = LENGTH / 2;
    const loopX = right - LOOP_RADIUS;
    const kinkX = KINK_X;

    // The cup, seen from above: a rim and its shallow inside.
    ellipse(g, METAL, CUP_X, 0, CUP_RADIUS * 2, CUP_RADIUS * 2, 3);
    ellipse(g, GLASS, CUP_X, 0, CUP_RADIUS * 1.3, CUP_RADIUS * 1.3, 2);

    // The two arms, mirrored about the center line, each with its squeeze
    // kink, running from the cup into the ring.
    for (const side of [-1, 1]) {
      const armY = side * ARM_GAP;
      wire(g, [
        [CUP_X + 5, side * (CUP_RADIUS - 5)],
        [CUP_X + 17, armY],
        [kinkX - 10, armY],
        [kinkX, side * (ARM_GAP - 8)],
        [kinkX + 10, armY],
        [loopX - 7, side * (LOOP_RADIUS - 2)],
      ]);
    }

    // The coiled spring at the end.
    g.lineStyle(9, INK, 1).strokeCircle(loopX, 0, LOOP_RADIUS);
    g.lineStyle(5, METAL, 1).strokeCircle(loopX, 0, LOOP_RADIUS);

    // The flint on its post, across the cup.
    rect(g, METAL_DARK, CUP_X - 5, -CUP_RADIUS + 3, 10, CUP_RADIUS * 2 - 6, 2);
    rect(g, FLINT, CUP_X - 7, -6, 14, 12, 2);

    this.add(g);

    // The hit area is in the striker's own unrotated coordinates; Phaser
    // rotates the pointer into them, so it tilts along with the drawing.
    this.setInteractive(
      new Phaser.Geom.Rectangle(-LENGTH / 2 - 6, -CUP_RADIUS - 8, LENGTH + 12, CUP_RADIUS * 2 + 16),
      Phaser.Geom.Rectangle.Contains,
    );
    this.setAngle(TILT_DEGREES);

    scene.add.existing(this);
  }

  // Where the hand holds it: around both arms, at the squeeze kinks.
  grip(): Grip {
    return { ...localToScene(this, KINK_X, 0), angle: this.rotation };
  }

  // Where the cup is in the scene, after the striker's position, size, and
  // tilt: where the sparks fly from.
  cupPosition() {
    const offset = new Phaser.Math.Vector2(CUP_X * this.scaleX, 0);
    offset.rotate(this.rotation);
    return { x: this.x + offset.x, y: this.y + offset.y };
  }
}
