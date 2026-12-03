import type { Liquid } from "../data/liquids";

export const PLATE_ROWS = 2;
export const PLATE_COLUMNS = 6;

// One spot plate's game state: what's in each of its wells, read left to
// right, top to bottom. No Phaser.
export class WellPlateModel {
  cells: Array<Liquid | null> = Array(PLATE_ROWS * PLATE_COLUMNS).fill(null);
}
