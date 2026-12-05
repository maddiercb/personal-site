import type { Liquid } from "../data/liquids";
import type { Sample } from "../data/samples";
import type { PhStripModel } from "./PhStripModel";

export const PLATE_ROWS = 2;
export const PLATE_COLUMNS = 6;

// What's in one well. Either a liquid, with any powders stirred into it
// split by whether they dissolved or are still floating around as bits; or
// no liquid yet, just dry powder tipped in from a scoop.
export type Well = {
  liquid: Liquid | null;
  // Dry powder sitting in the well. Only while there's no liquid: once
  // liquid goes in, it dissolves or floats like anything stirred in.
  powder: Sample[];
  dissolved: Sample[];
  undissolved: Sample[];
  // A dirty splint or scoop brought traces of something else in: too little
  // to change how it looks, but it's no longer just what was put there.
  contaminated: boolean;
};

export function wellOf(liquid: Liquid): Well {
  return { liquid, powder: [], dissolved: [], undissolved: [], contaminated: false };
}

// The pH of what's in a well. Plain liquid reads as itself. With powders
// stirred in, it's the average of theirs: one powder reads as that powder,
// and an acid and a base stirred into the same well pull toward neutral.
// Cross-contamination is only traces, too little to move the reading.
export function wellPH(well: Well) {
  const powders = [...well.dissolved, ...well.undissolved];
  if (!powders.length) return well.liquid?.ph ?? 7;
  return powders.reduce((sum, powder) => sum + powder.ph, 0) / powders.length;
}

// Two wells hold the same things.
export function sameWell(a: Well, b: Well) {
  return (
    a.liquid === b.liquid &&
    a.contaminated === b.contaminated &&
    a.powder.length === b.powder.length &&
    a.dissolved.length === b.dissolved.length &&
    a.undissolved.length === b.undissolved.length
  );
}

function copyWell(well: Well): Well {
  return {
    liquid: well.liquid,
    powder: [...well.powder],
    dissolved: [...well.dissolved],
    undissolved: [...well.undissolved],
    contaminated: well.contaminated,
  };
}

// Put a powder into a well's liquid: soluble powders dissolve, the rest stay
// suspended.
function mixIn(well: Well, powder: Sample) {
  const into = powder.soluble ? well.dissolved : well.undissolved;
  if (!into.includes(powder)) into.push(powder);
}

// One spot plate's game state: what's in each of its wells, read left to
// right, top to bottom. No Phaser.
let nextPlateId = 1;

export class WellPlateModel {
  cells: Array<Well | null> = Array(PLATE_ROWS * PLATE_COLUMNS).fill(null);

  // A pH strip standing in each well, if one's been put there.
  strips: Array<PhStripModel | null> = Array(PLATE_ROWS * PLATE_COLUMNS).fill(null);

  // Tells plates apart, so a splint can remember which wells it has been in.
  readonly id = nextPlateId++;

  wellKey(cell: number) {
    return `${this.id}:${cell}`;
  }

  // What a well would hold after stirring powders into it, without changing
  // anything. Null if there's no liquid to stir.
  // `dirty`: the splint has residue from earlier wells on it, which
  // cross-contaminates this one.
  previewStir(cell: number, powders: Sample[], dirty = false): Well | null {
    const well = this.cells[cell];
    if (!well?.liquid) return null;
    const next = copyWell(well);
    next.contaminated ||= dirty;
    for (const powder of powders) mixIn(next, powder);
    return next;
  }

  // Stir powders into a well for real. Returns false if there's no liquid.
  stirIn(cell: number, powders: Sample[], dirty = false) {
    const next = this.previewStir(cell, powders, dirty);
    if (!next) return false;
    this.cells[cell] = next;
    return true;
  }

  // A drop of liquid into a well. An empty well starts with it. Dry powder
  // already there dissolves or floats in it. A well that already has liquid
  // just gets a little more.
  addLiquid(cell: number, liquid: Liquid) {
    const well = this.cells[cell];
    if (!well) {
      this.cells[cell] = wellOf(liquid);
      return;
    }
    if (well.liquid) return;
    const next = copyWell(well);
    next.liquid = liquid;
    for (const powder of next.powder) mixIn(next, powder);
    next.powder = [];
    this.cells[cell] = next;
  }

  // Tip a scoop of powder into a well. Into an empty or dry well it sits as
  // dry powder; into liquid it dissolves or floats, as if stirred in.
  // `dirty`: the scoop had traces of another powder on it.
  dump(cell: number, powder: Sample, dirty = false) {
    const well = this.cells[cell];
    if (well?.liquid) {
      this.stirIn(cell, [powder], dirty);
      return;
    }
    const next: Well = well
      ? copyWell(well)
      : { liquid: null, powder: [], dissolved: [], undissolved: [], contaminated: false };
    if (!next.powder.includes(powder)) next.powder.push(powder);
    next.contaminated ||= dirty;
    this.cells[cell] = next;
  }
}
