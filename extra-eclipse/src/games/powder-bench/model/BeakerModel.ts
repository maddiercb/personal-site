// The beaker's game state: how full it is. No Phaser, like FaucetModel.

export class BeakerModel {
  // 0 is empty, 1 is full.
  level = 0;

  // True while water keeps coming in after it's full (SPEC.md →
  // Consequences: it overflows into the sink).
  overflowing = false;

  fill(amount: number) {
    this.overflowing = this.level >= 1;
    this.level = Math.min(1, this.level + amount);
  }

  stopFilling() {
    this.overflowing = false;
  }
}
