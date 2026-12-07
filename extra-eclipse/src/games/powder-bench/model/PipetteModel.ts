import type { Liquid } from "../data/liquids";

// One pipette's game state: what it has drawn up, and how many wells' worth
// of it is left. No Phaser.
//
// Drawing liquid up from the beaker fills it with enough for four wells.
// Each drop into a well uses one; once it's empty it has to be refilled.
export const PIPETTE_CAPACITY = 4;

export class PipetteModel {
  // What it holds, or null once it's empty.
  contents: Liquid | null = null;
  drops = 0;

  fill(liquid: Liquid) {
    this.contents = liquid;
    this.drops = PIPETTE_CAPACITY;
  }

  // Squeeze one well's worth out. Returns the liquid, or null if it was
  // empty.
  squeeze() {
    const liquid = this.contents;
    if (!liquid) return null;
    this.drops--;
    if (this.drops === 0) this.contents = null;
    return liquid;
  }
}
