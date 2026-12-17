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

  // True once it has been stirred into a well: still wet, but with powder
  // residue and murky water on it, not clean from the beaker.
  dirty = false;

  // Which wells it has been stirred in (WellPlateModel.wellKey), so it
  // carries their residue to other wells but not back into its own.
  private stirredIn = new Set<string>();

  // Stirring the tip in a well washes any powder off into it, and leaves the
  // splint dirty with that well's residue. Returns the powder that came off.
  stirInto(wellKey: string) {
    const washed = this.coating;
    this.coating = [];
    this.dirty = true;
    this.stirredIn.add(wellKey);
    return washed;
  }

  // Whether stirring in this well would bring in residue from somewhere
  // else.
  carriesResidueInto(wellKey: string) {
    return [...this.stirredIn].some((key) => key !== wellKey);
  }

  // Powder only sticks to a wet splint. Returns whether it stuck.
  dip(sample: Sample) {
    if (!this.wet) return false;
    if (!this.coating.includes(sample)) this.coating.push(sample);
    return true;
  }
}
