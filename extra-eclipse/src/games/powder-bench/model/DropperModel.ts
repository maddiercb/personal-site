// The HCl bottle's dropper: how many wells' worth of acid it still holds.
// No Phaser.
//
// It holds enough for two wells. Each squeeze into a well uses one; putting
// it back in the bottle fills it up again.
export const DROPPER_CAPACITY = 2;

export class DropperModel {
  drops = DROPPER_CAPACITY;

  get empty() {
    return this.drops === 0;
  }

  // Squeeze one well's worth out. Returns false if there's nothing left.
  squeeze() {
    if (this.empty) return false;
    this.drops--;
    return true;
  }

  refill() {
    this.drops = DROPPER_CAPACITY;
  }
}
