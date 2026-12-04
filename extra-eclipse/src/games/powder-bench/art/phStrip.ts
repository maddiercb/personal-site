import Phaser from "phaser";
import { DRY_PAD, phColor } from "../data/ph";
import type { PhStripModel } from "../model/PhStripModel";
import { mix, poly, type Pt } from "./ink";

const BACKING = 0xfcfcf8;

// How much of the strip is the indicator pad, at its dipping end.
const PAD_SHARE = 0.24;

// The pad's color right now: dry, or partway to (or all the way at) the
// color for the strip's reading.
export function padColor(strip: PhStripModel) {
  if (strip.reading === null) return DRY_PAD;
  return mix(DRY_PAD, phColor(strip.reading), strip.developed);
}

// A strip as a long thin rectangle, starting at `end` (the middle of its pad
// end) and running `length` along `angle` (radians; 0 points right).
export function drawPhStrip(
  g: Phaser.GameObjects.Graphics,
  strip: PhStripModel,
  end: Pt,
  angle: number,
  length: number,
  width: number,
  ink: number,
) {
  const along = new Phaser.Math.Vector2(Math.cos(angle), Math.sin(angle));
  const across = new Phaser.Math.Vector2(-along.y, along.x).scale(width / 2);
  // The four corners of the stretch from `from` to `to` along the strip.
  const band = (from: number, to: number): Pt[] => {
    const a = along.clone().scale(from);
    const b = along.clone().scale(to);
    return [
      [end[0] + a.x + across.x, end[1] + a.y + across.y],
      [end[0] + b.x + across.x, end[1] + b.y + across.y],
      [end[0] + b.x - across.x, end[1] + b.y - across.y],
      [end[0] + a.x - across.x, end[1] + a.y - across.y],
    ];
  };
  poly(g, BACKING, band(0, length), ink);
  poly(g, padColor(strip), band(0, length * PAD_SHARE), ink);
}
