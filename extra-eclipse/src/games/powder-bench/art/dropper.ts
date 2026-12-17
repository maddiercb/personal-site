import Phaser from "phaser";
import { ellipse, roundRect } from "./ink";
import { GLASS, INK } from "../palette";

// A glass dropper standing upright: a rubber bulb on top, a glass tube
// tapering to a fine tip at the bottom. Shared by the dropper in hand and
// the one standing in its bottle.
export const DROPPER_TUBE = 74;
const TUBE_WIDTH = 12;
const TAPER = 18;
const TIP = 1.5; // half the width of the very tip
const BULB_WIDTH = 24;
const BULB_HEIGHT = 32;
const COLLAR = 10;
export const DROPPER_HEIGHT = DROPPER_TUBE + COLLAR + BULB_HEIGHT - 4;
const RUBBER = 0xd8574a;

type Pt = [number, number];

// The outline of the glass from `level` down to the tip at (x, y): the
// whole tube if `level` is its top, or just the liquid in it if lower.
function glassBelow(x: number, y: number, level: number): Pt[] {
  const half = TUBE_WIDTH / 2;
  const shoulder = y - TAPER;
  if (level <= shoulder) {
    return [
      [x - half, level],
      [x + half, level],
      [x + half, shoulder],
      [x + TIP, y],
      [x - TIP, y],
      [x - half, shoulder],
    ];
  }
  // Partway down the taper: narrower there.
  const w = TIP + ((half - TIP) * (y - level)) / TAPER;
  return [
    [x - w, level],
    [x + w, level],
    [x + TIP, y],
    [x - TIP, y],
  ];
}

function fillPts(g: Phaser.GameObjects.Graphics, color: number, pts: Pt[]) {
  g.fillStyle(color, 1).fillPoints(pts.map(([px, py]) => new Phaser.Math.Vector2(px, py)), true);
}

// (x, y) is the very end of the tip. `fill`: how full the tube is, 0 to 1,
// in `liquid`'s color. The liquid sits at the tip end, since a dropper is
// held tip down.
export function drawDropper(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  fill = 0,
  liquid = GLASS,
  ink = 4,
) {
  const top = y - DROPPER_TUBE;
  const half = TUBE_WIDTH / 2;
  const tube = glassBelow(x, y, top);
  fillPts(g, GLASS, tube);
  if (fill > 0) fillPts(g, liquid, glassBelow(x, y, y - fill * (DROPPER_TUBE - 4)));
  // A highlight down the left of the tube, then the outline over it all.
  g.lineStyle(2, 0xffffff, 0.9).lineBetween(x - half + 3.5, top + 6, x - half + 3.5, y - TAPER - 4);
  g.lineStyle(ink, INK, 1).strokePoints(
    tube.map(([px, py]) => new Phaser.Math.Vector2(px, py)),
    true,
  );

  ellipse(g, RUBBER, x, top - COLLAR - BULB_HEIGHT / 2 + 4, BULB_WIDTH, BULB_HEIGHT, ink);
  roundRect(g, RUBBER, x - half - 3, top - COLLAR, TUBE_WIDTH + 6, COLLAR + 2, 3, ink);
}
