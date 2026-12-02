import type { GasLevel } from "./GasValveModel";

// The chance that one strike lights the burner, by gas level. Too little gas
// never catches; more gas catches more often. Index = level.
export const LIGHT_CHANCE: Record<GasLevel, number> = {
  0: 0,
  1: 0,
  2: 0.3,
  3: 0.65,
};

// The Bunsen burner's game state. No Phaser, like the other models.
//
// The flame's size and color come from the gas valve's level, so all the
// burner itself has to know is whether it's lit.
export class BurnerModel {
  lit = false;

  // One squeeze of the striker over the burner. Returns true if this strike
  // lit it. `random` is a parameter so a test can make the roll predictable.
  strike(level: GasLevel, random: () => number = Math.random) {
    if (this.lit) return false;
    this.lit = random() < LIGHT_CHANCE[level];
    return this.lit;
  }
}
