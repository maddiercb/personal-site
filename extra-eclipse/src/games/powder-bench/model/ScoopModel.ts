import type { Sample } from "../data/samples";

// One scoop's game state. No Phaser.
export class ScoopModel {
  // The powder heaped in it right now, if any.
  contents: Sample | null = null;

  // Every powder it has tipped out: a little of each stays stuck to it.
  residue: Sample[] = [];

  // How much of that residue is still stuck on: 1 just after tipping
  // powder out, down to 0 as it's wiped off on the dish towel.
  traces = 0;

  // Scoop up some of a powder. Only into an empty scoop: one with a
  // different powder in it would carry that powder into this one's well.
  fill(sample: Sample) {
    if (this.contents && this.contents !== sample) return false;
    this.contents = sample;
    return true;
  }

  // Whether tipping out what it holds now would bring traces of some other
  // powder along with it. Leftovers of the same powder don't count.
  carriesResidue() {
    return this.residue.some((powder) => powder !== this.contents);
  }

  // Tip out what it holds, leaving a little of it behind on the scoop.
  // Returns the powder, or null if it was empty.
  dump() {
    const powder = this.contents;
    if (!powder) return null;
    this.contents = null;
    if (!this.residue.includes(powder)) this.residue.push(powder);
    // Fresh residue on top of anything half wiped off.
    this.traces = 1;
    return powder;
  }

  // Rub `amount` of the residue off (1 is all of it). Once it's all gone,
  // the scoop is clean: it no longer carries traces of anything.
  wipe(amount: number) {
    if (!this.residue.length) return;
    this.traces = Math.max(0, this.traces - amount);
    if (this.traces === 0) this.residue = [];
  }
}
