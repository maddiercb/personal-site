// One splint's game state. No Phaser, like the other models.
//
// SPEC.md describes dry / damp / soaked. For now it's just wet or not:
// dipping it in a beaker of water wets it in one click.

export class SplintModel {
  wet = false;
}
