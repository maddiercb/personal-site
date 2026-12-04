// One pH test strip's game state. No Phaser.
//
// A strip is used once: dipped into a well, it takes that well's pH as its
// reading, and its pad changes color over the next second or so.
export class PhStripModel {
  // The pH it read, or null while it's still unused.
  reading: number | null = null;
  // How far the color has come in, 0 (just dipped) to 1 (fully developed).
  developed = 0;

  get used() {
    return this.reading !== null;
  }

  get ready() {
    return this.used && this.developed >= 1;
  }

  dip(ph: number) {
    if (this.used) return false;
    this.reading = ph;
    this.developed = 0;
    return true;
  }

  // Let `amount` more of the color come in. Returns true if anything changed.
  develop(amount: number) {
    if (!this.used || this.developed >= 1) return false;
    this.developed = Math.min(1, this.developed + amount);
    return true;
  }
}
