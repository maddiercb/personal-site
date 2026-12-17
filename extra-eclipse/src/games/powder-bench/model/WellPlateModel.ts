import { HCL, type Liquid } from "../data/liquids";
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
  // Carbonates that met the acid and fizzed: used up, turned into salts
  // that stay dissolved. More acid does nothing to them.
  reacted: Sample[];
  // A dirty splint or scoop brought traces of something else in: too little
  // to change how it looks, but it's no longer just what was put there.
  contaminated: boolean;
};

export function wellOf(liquid: Liquid): Well {
  return { liquid, powder: [], dissolved: [], undissolved: [], reacted: [], contaminated: false };
}

// A carbonate meeting the acid in a well: which powders fizzed, and whether
// they were already sitting in water when the acid arrived (a weaker fizz,
// since everything's diluted). `fading`: the grains or dry heap that fizz
// away as it goes, for the art to fade out.
export type Fizz = { powders: Sample[]; weak: boolean; fading: Sample[] };

// Whether a well's liquid is the acid. Water added to acid only dilutes
// it: it's still acid.
export function isAcid(well: Well | null) {
  return well?.liquid === HCL;
}

// The pH of what's in a well. Acid reads as acid. Plain liquid reads as
// itself. With powders
// stirred in, it's the average of theirs: one powder reads as that powder,
// and an acid and a base stirred into the same well pull toward neutral.
// Cross-contamination is only traces, too little to move the reading.
export function wellPH(well: Well) {
  // The acid swamps everything else: even after a carbonate fizzes, there's
  // plenty left over.
  if (isAcid(well)) return HCL.ph;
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
    a.undissolved.length === b.undissolved.length &&
    a.reacted.length === b.reacted.length
  );
}

function copyWell(well: Well): Well {
  return {
    liquid: well.liquid,
    powder: [...well.powder],
    dissolved: [...well.dissolved],
    undissolved: [...well.undissolved],
    reacted: [...well.reacted],
    contaminated: well.contaminated,
  };
}

// Put a powder into a well's liquid: soluble powders dissolve, the rest stay
// suspended.
function mixIn(well: Well, powder: Sample) {
  const into = powder.soluble ? well.dissolved : well.undissolved;
  if (!into.includes(powder)) into.push(powder);
}

// If the well is acid, any carbonate in it fizzes and is used up. Changes
// `well`; returns what fizzed, or null if nothing did. `wasDry`: the
// powders were a dry heap a moment ago, which fizzes away as a whole.
function react(well: Well, weak: boolean, wasDry: boolean): Fizz | null {
  if (!isAcid(well)) return null;
  const powders = [...well.dissolved, ...well.undissolved].filter((p) => p.fizz);
  if (!powders.length) return null;
  well.dissolved = well.dissolved.filter((p) => !p.fizz);
  well.undissolved = well.undissolved.filter((p) => !p.fizz);
  for (const powder of powders) if (!well.reacted.includes(powder)) well.reacted.push(powder);
  return { powders, weak, fading: powders.filter((p) => wasDry || !p.soluble) };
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

  // What a well would hold after stirring powders into it, and anything
  // that fizzed, without changing the plate. Null if there's no liquid to
  // stir. `dirty`: the splint or scoop has traces of something else on it,
  // which cross-contaminates this well.
  private mixed(cell: number, powders: Sample[], dirty: boolean) {
    const well = this.cells[cell];
    if (!well?.liquid) return null;
    const next = copyWell(well);
    next.contaminated ||= dirty;
    for (const powder of powders) mixIn(next, powder);
    // Powder into acid: full strength, whichever went in first.
    const fizz = react(next, false, false);
    return { next, fizz };
  }

  previewStir(cell: number, powders: Sample[], dirty = false): Well | null {
    return this.mixed(cell, powders, dirty)?.next ?? null;
  }

  // Stir powders into a well for real. Returns what fizzed, if anything.
  stirIn(cell: number, powders: Sample[], dirty = false): Fizz | null {
    const result = this.mixed(cell, powders, dirty);
    if (!result) return null;
    this.cells[cell] = result.next;
    return result.fizz;
  }

  // A drop of liquid into a well. An empty well starts with it. Dry powder
  // already there dissolves or floats in it. Acid into water turns it to
  // acid; anything else into a well that already has liquid just adds a
  // little more. Returns what fizzed, if anything.
  addLiquid(cell: number, liquid: Liquid): Fizz | null {
    const well = this.cells[cell];
    if (!well) {
      this.cells[cell] = wellOf(liquid);
      return null;
    }
    const next = copyWell(well);
    let fizz: Fizz | null;
    if (!next.liquid) {
      // Onto a dry heap: the clearest result.
      next.liquid = liquid;
      for (const powder of next.powder) mixIn(next, powder);
      next.powder = [];
      fizz = react(next, false, true);
    } else if (liquid === HCL && !isAcid(next)) {
      // Into a well that already had water: anything in it is diluted.
      next.liquid = HCL;
      fizz = react(next, true, false);
    } else {
      return null;
    }
    this.cells[cell] = next;
    return fizz;
  }

  // Tip a scoop of powder into a well. Into an empty or dry well it sits as
  // dry powder; into liquid it dissolves or floats, as if stirred in.
  // `dirty`: the scoop had traces of another powder on it.
  // Returns what fizzed, if anything.
  dump(cell: number, powder: Sample, dirty = false): Fizz | null {
    const well = this.cells[cell];
    if (well?.liquid) return this.stirIn(cell, [powder], dirty);
    const next: Well = well
      ? copyWell(well)
      : { liquid: null, powder: [], dissolved: [], undissolved: [], reacted: [], contaminated: false };
    if (!next.powder.includes(powder)) next.powder.push(powder);
    next.contaminated ||= dirty;
    this.cells[cell] = next;
    return null;
  }
}
