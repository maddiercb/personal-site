// The wall gas valve's game state. No Phaser, like the other models.
//
// SPEC.md → Gas valve: four notches, off and 1–3. Each click moves one notch
// in the current direction: up from off to 3, then back down to off, then up
// again. So the valve has to remember which way it's turning.

export type GasLevel = 0 | 1 | 2 | 3;

export class GasValveModel {
  level: GasLevel = 0;
  direction: 1 | -1 = 1;

  click() {
    if (this.level === 3) this.direction = -1;
    if (this.level === 0) this.direction = 1;
    this.level = (this.level + this.direction) as GasLevel;
  }

  get on() {
    return this.level > 0;
  }
}
