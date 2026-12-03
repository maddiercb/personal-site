import Phaser from "phaser";
import type { Liquid } from "../data/liquids";
import { PLATE_COLUMNS, PLATE_ROWS } from "../model/WellPlateModel";
import { ellipse, roundRect } from "./ink";

// The spot plate at its normal size on the bench. The close-up draws the
// same plate scaled up.
export const PLATE_WIDTH = 190;
export const PLATE_HEIGHT = 80;
const WELL_RADIUS = 10;

const PORCELAIN = 0xf7f7f4;
const EMPTY_WELL = 0xe1e5e8;

// The center of well `i`, relative to the plate's top-left corner.
export function cellCenter(i: number, scale: number) {
  const column = i % PLATE_COLUMNS;
  const row = Math.floor(i / PLATE_COLUMNS);
  return {
    x: (PLATE_WIDTH / PLATE_COLUMNS) * (column + 0.5) * scale,
    y: (PLATE_HEIGHT / PLATE_ROWS) * (row + 0.5) * scale,
  };
}

export function cellRadius(scale: number) {
  return WELL_RADIUS * scale;
}

// The plate with its top-left corner at (left, top), at `scale`, with each
// well filled with whatever liquid is in it.
export function drawPlate(
  g: Phaser.GameObjects.Graphics,
  left: number,
  top: number,
  scale: number,
  cells: Array<Liquid | null>,
) {
  // Keep the outline weight readable whether the plate is small or blown up.
  const ink = Math.min(6, 3 + scale);
  roundRect(g, PORCELAIN, left, top, PLATE_WIDTH * scale, PLATE_HEIGHT * scale, 14 * scale, ink + 2);
  cells.forEach((liquid, i) => {
    const c = cellCenter(i, scale);
    const r = cellRadius(scale);
    ellipse(g, liquid?.color ?? EMPTY_WELL, left + c.x, top + c.y, r * 2, r * 2, ink);
  });
}
