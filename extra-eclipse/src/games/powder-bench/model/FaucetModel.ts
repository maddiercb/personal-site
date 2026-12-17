// The faucet's game state. No Phaser here: the model is the truth about
// whether water is running, and objects/Faucet.ts only draws it. That split
// is what lets other things (a beaker filling, a splint going out) ask the
// model, and what lets this be unit tested later without a canvas.

export class FaucetModel {
  on = false;

  toggle() {
    this.on = !this.on;
  }
}
