import type { Liquid } from "../data/liquids";
import type { Sample } from "../data/samples";

export const PLATE_ROWS = 2;
export const PLATE_COLUMNS = 6;

// What's in one well: a liquid, plus any powders stirred into it, split by
// whether they dissolved or are still floating around as bits.
export type Well = {
  liquid: Liquid;
  dissolved: Sample[];
  undissolved: Sample[];
};

export function wellOf(liquid: Liquid): Well {
  return { liquid, dissolved: [], undissolved: [] };
}

// One spot plate's game state: what's in each of its wells, read left to
// right, top to bottom. No Phaser.
export class WellPlateModel {
  cells: Array<Well | null> = Array(PLATE_ROWS * PLATE_COLUMNS).fill(null);

  // What a well would hold after stirring powders into it, without changing
  // anything. Soluble powders dissolve; the rest stay suspended. Null if the
  // well is empty.
  previewStir(cell: number, powders: Sample[]): Well | null {
    const well = this.cells[cell];
    if (!well) return null;
    const next = {
      liquid: well.liquid,
      dissolved: [...well.dissolved],
      undissolved: [...well.undissolved],
    };
    for (const powder of powders) {
      const into = powder.soluble ? next.dissolved : next.undissolved;
      if (!into.includes(powder)) into.push(powder);
    }
    return next;
  }

  // Stir powders into a well for real. Returns false if the well is empty.
  stirIn(cell: number, powders: Sample[]) {
    const next = this.previewStir(cell, powders);
    if (!next) return false;
    this.cells[cell] = next;
    return true;
  }
}
