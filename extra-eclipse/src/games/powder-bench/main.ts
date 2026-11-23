import Phaser from "phaser";
import { GAME_HEIGHT, GAME_WIDTH } from "./layout";
import { INK } from "./palette";
import { BenchScene } from "./scenes/BenchScene";

export function startPowderBench(parent: HTMLElement) {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: INK,
    // Keeps the console clean on a page that isn't only a game.
    banner: false,
    scale: {
      // Scale the fixed 1920×1080 frame to fit the parent, keeping 16:9.
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [BenchScene],
  });
}
