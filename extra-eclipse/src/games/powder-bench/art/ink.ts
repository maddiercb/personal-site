import Phaser from "phaser";
import { INK, INK_WIDTH } from "../palette";

// Small drawing helpers so every shape gets the same coloring-book treatment:
// a flat fill, then an ink outline on top.

export type Pt = [number, number];

// The coloring-book "one shadow tone": the same color, a step darker.
export function darker(color: number, amount = 30) {
  const c = Phaser.Display.Color.IntegerToColor(color);
  return Phaser.Display.Color.GetColor(
    Math.max(0, c.red - amount),
    Math.max(0, c.green - amount),
    Math.max(0, c.blue - amount),
  );
}

// Blend two colors: amount 0 is all `a`, 1 is all `b`.
export function mix(a: number, b: number, amount: number) {
  const from = Phaser.Display.Color.IntegerToColor(a);
  const to = Phaser.Display.Color.IntegerToColor(b);
  const channel = (x: number, y: number) => Math.round(x + (y - x) * amount);
  return Phaser.Display.Color.GetColor(
    channel(from.red, to.red),
    channel(from.green, to.green),
    channel(from.blue, to.blue),
  );
}

const toVectors = (pts: Pt[]) =>
  pts.map(([x, y]) => new Phaser.Math.Vector2(x, y));

// Thick strokes can leave notches at sharp corners. A dot of ink at each
// corner rounds them off, like a real pen line would.
function roundCorners(g: Phaser.GameObjects.Graphics, pts: Pt[], width: number) {
  g.fillStyle(INK, 1);
  for (const [x, y] of pts) g.fillCircle(x, y, width / 2);
}

export function poly(
  g: Phaser.GameObjects.Graphics,
  fill: number,
  pts: Pt[],
  width = INK_WIDTH,
) {
  const points = toVectors(pts);
  g.fillStyle(fill, 1).fillPoints(points, true);
  g.lineStyle(width, INK, 1).strokePoints(points, true);
  roundCorners(g, pts, width);
}

export function rect(
  g: Phaser.GameObjects.Graphics,
  fill: number,
  x: number,
  y: number,
  w: number,
  h: number,
  width = INK_WIDTH,
) {
  poly(g, fill, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], width);
}

export function roundRect(
  g: Phaser.GameObjects.Graphics,
  fill: number,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  width = INK_WIDTH,
) {
  g.fillStyle(fill, 1).fillRoundedRect(x, y, w, h, radius);
  g.lineStyle(width, INK, 1).strokeRoundedRect(x, y, w, h, radius);
}

// Ellipses and circles are positioned by their center.
export function ellipse(
  g: Phaser.GameObjects.Graphics,
  fill: number,
  cx: number,
  cy: number,
  w: number,
  h: number,
  width = INK_WIDTH,
) {
  g.fillStyle(fill, 1).fillEllipse(cx, cy, w, h);
  g.lineStyle(width, INK, 1).strokeEllipse(cx, cy, w, h);
}

export function line(
  g: Phaser.GameObjects.Graphics,
  pts: Pt[],
  width = INK_WIDTH,
) {
  g.lineStyle(width, INK, 1).strokePoints(toVectors(pts), false);
  roundCorners(g, pts, width);
}

// A pipe or hose along a path: a wide ink stroke with a narrower colored
// stroke on top, which leaves an ink outline on both sides.
export function tube(
  g: Phaser.GameObjects.Graphics,
  fill: number,
  pts: Pt[],
  thickness: number,
) {
  const outer = thickness + INK_WIDTH * 2;
  g.lineStyle(outer, INK, 1).strokePoints(toVectors(pts), false);
  g.fillStyle(INK, 1);
  for (const [x, y] of pts) g.fillCircle(x, y, outer / 2);

  g.lineStyle(thickness, fill, 1).strokePoints(toVectors(pts), false);
  g.fillStyle(fill, 1);
  for (const [x, y] of pts) g.fillCircle(x, y, thickness / 2);
}

export function curve(from: Pt, control: Pt, to: Pt, steps = 24): Pt[] {
  return new Phaser.Curves.QuadraticBezier(
    new Phaser.Math.Vector2(...from),
    new Phaser.Math.Vector2(...control),
    new Phaser.Math.Vector2(...to),
  )
    .getPoints(steps)
    .map((p) => [p.x, p.y] as Pt);
}
