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
  // A dirty splint was stirred in: traces of something, too little to
  // change how it looks, but it's no longer clean water.
  contaminated: boolean;
};

export function wellOf(liquid: Liquid): Well {
  return { liquid, dissolved: [], undissolved: [], contaminated: false };
}

// Two wells hold the same things.
export function sameWell(a: Well, b: Well) {
  return (
    a.liquid === b.liquid &&
    a.contaminated === b.contaminated &&
    a.dissolved.length === b.dissolved.length &&
    a.undissolved.length === b.undissolved.length
  );
}

// One spot plate's game state: what's in each of its wells, read left to
// right, top to bottom. No Phaser.
let nextPlateId = 1;

export class WellPlateModel {
  cells: Array<Well | null> = Array(PLATE_ROWS * PLATE_COLUMNS).fill(null);

  // Tells plates apart, so a splint can remember which wells it has been in.
  readonly id = nextPlateId++;

  wellKey(cell: number) {
    return `${this.id}:${cell}`;
  }

  // What a well would hold after stirring powders into it, without changing
  // anything. Soluble powders dissolve; the rest stay suspended. Null if the
  // well is empty.
  // `dirty`: the splint has residue from earlier wells on it, which
  // cross-contaminates this one.
  previewStir(cell: number, powders: Sample[], dirty = false): Well | null {
    const well = this.cells[cell];
    if (!well) return null;
    const next = {
      liquid: well.liquid,
      dissolved: [...well.dissolved],
      undissolved: [...well.undissolved],
      contaminated: well.contaminated || dirty,
    };
    for (const powder of powders) {
      const into = powder.soluble ? next.dissolved : next.undissolved;
      if (!into.includes(powder)) into.push(powder);
    }
    return next;
  }

  // Stir powders into a well for real. Returns false if the well is empty.
  stirIn(cell: number, powders: Sample[], dirty = false) {
    const next = this.previewStir(cell, powders, dirty);
    if (!next) return false;
    this.cells[cell] = next;
    return true;
  }
}
