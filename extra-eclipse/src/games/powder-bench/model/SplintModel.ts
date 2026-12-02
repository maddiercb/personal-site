import type { Sample } from "../data/samples";

// One splint's game state. No Phaser, like the other models.
//
// SPEC.md describes dry / damp / soaked. For now it's just wet or not:
// dipping it in a beaker of water wets it in one click.

export class SplintModel {
  wet = false;

  // Powders stuck to the tip, in the order they were picked up. More than
  // one means a contaminated splint (SPEC.md → Consequences: reusing a
  // splint mixes the colors).
  coating: Sample[] = [];

  // Powder only sticks to a wet splint. Returns whether it stuck.
  dip(sample: Sample) {
    if (!this.wet) return false;
    if (!this.coating.includes(sample)) this.coating.push(sample);
    return true;
  }
}
