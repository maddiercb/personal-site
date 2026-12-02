// The Bunsen burner's game state. No Phaser, like the other models.
//
// The flame's size and color come from the gas valve's level, so all the
// burner itself has to know is whether it's lit.

export class BurnerModel {
  lit = false;
}
