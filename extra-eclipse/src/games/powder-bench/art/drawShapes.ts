import Phaser from "phaser";
import { ellipse, line, poly, rect, roundRect, type Pt } from "./ink";

// Art stored as data instead of drawing code: a list of shapes per layer,
// saved as JSON in art/shapes/. One function draws any of it, so an
// object's look can change by editing the file (and, later, in a shape
// editor) without touching its code.
//
// Coordinates are relative to the object's (0, 0), the middle of its base,
// like everything else. Colors are "#rrggbb". `outline` is the ink line's
// width; leave it out for the usual INK_WIDTH.

export type Shape =
  | { type: "poly"; fill: string; points: Pt[]; outline?: number }
  | { type: "rect"; fill: string; x: number; y: number; width: number; height: number; outline?: number }
  | {
      type: "roundRect";
      fill: string;
      x: number;
      y: number;
      width: number;
      height: number;
      radius: number;
      outline?: number;
    }
  // Positioned by its center, like ellipse() in ink.ts.
  | { type: "ellipse"; fill: string; x: number; y: number; width: number; height: number; outline?: number }
  // Just an ink line, no fill.
  | { type: "line"; points: Pt[]; outline?: number };

export type ShapeArt = {
  name: string;
  // Named groups of shapes. An object draws whichever layers fit its state,
  // e.g. the HCl bottle draws "bottle", then "dropperIn" or "dropperOut".
  layers: Record<string, Shape[]>;
  // Named points the code attaches things to: where a text label goes, or
  // where water is drawn. Kept with the art so they move with it.
  anchors?: Record<string, Pt>;
};

// JSON imports come in typed loosely ("type" is just a string), so this
// states what the file is meant to hold. drawShapes throws on a shape type
// it doesn't know, so a typo in a file shows up as soon as it's drawn.
export function shapeArt(json: unknown) {
  return json as ShapeArt;
}

const color = (hex: string) => parseInt(hex.slice(1), 16);

// Draws the shapes in order, so later ones cover earlier ones.
export function drawShapes(g: Phaser.GameObjects.Graphics, shapes: Shape[]) {
  for (const s of shapes) {
    switch (s.type) {
      case "poly":
        poly(g, color(s.fill), s.points, s.outline);
        break;
      case "rect":
        rect(g, color(s.fill), s.x, s.y, s.width, s.height, s.outline);
        break;
      case "roundRect":
        roundRect(g, color(s.fill), s.x, s.y, s.width, s.height, s.radius, s.outline);
        break;
      case "ellipse":
        ellipse(g, color(s.fill), s.x, s.y, s.width, s.height, s.outline);
        break;
      case "line":
        line(g, s.points, s.outline);
        break;
      default:
        throw new Error(`Unknown shape type: ${(s as { type: string }).type}`);
    }
  }
}

// The smallest rectangle around all the shapes (not counting the outline's
// thickness). Handy for an object's click area, so it follows the art.
export function shapeBounds(shapes: Shape[]) {
  const xs: number[] = [];
  const ys: number[] = [];
  for (const s of shapes) {
    if (s.type === "poly" || s.type === "line") {
      for (const [x, y] of s.points) {
        xs.push(x);
        ys.push(y);
      }
    } else if (s.type === "ellipse") {
      xs.push(s.x - s.width / 2, s.x + s.width / 2);
      ys.push(s.y - s.height / 2, s.y + s.height / 2);
    } else {
      xs.push(s.x, s.x + s.width);
      ys.push(s.y, s.y + s.height);
    }
  }
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  return new Phaser.Geom.Rectangle(left, top, Math.max(...xs) - left, Math.max(...ys) - top);
}
