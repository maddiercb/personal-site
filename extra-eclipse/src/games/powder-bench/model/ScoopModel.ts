import type { Sample } from "../data/samples";

// One scoop's game state: the powder it's carrying, if any. No Phaser.
export class ScoopModel {
  contents: Sample | null = null;

  // Scoop up some of a powder. Only into an empty scoop: one with a
  // different powder in it would carry that powder into this one's well.
  fill(sample: Sample) {
    if (this.contents && this.contents !== sample) return false;
    this.contents = sample;
    return true;
  }
}
