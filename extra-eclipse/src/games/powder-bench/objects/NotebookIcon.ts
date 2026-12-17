import Phaser from "phaser";
import { ellipse, poly, roundRect } from "../art/ink";
import { HIGHLIGHT, NOTEBOOK } from "../palette";

// Drawn from a 90×86 design, scaled up to this size on screen.
const SCALE = 1.25;
const WIDTH = 90 * SCALE;
const HEIGHT = 86 * SCALE;
// Top-right corner, inset a little from the frame's edges.
const X = 1920 - WIDTH - 36;
const Y = 14;

// A little spiral notebook in the top-right corner. Part of the game's UI
// rather than the bench, so it sits above everything and always works.
export class NotebookIcon {
  constructor(scene: Phaser.Scene, onClick: () => void, depth: number) {
    const g = scene.add.graphics().setDepth(depth);
    const s = SCALE;

    roundRect(g, NOTEBOOK, X + 10 * s, Y, WIDTH - 10 * s, HEIGHT, 8 * s, 5);
    // The page edges peeking out on the right.
    poly(g, HIGHLIGHT, [
      [X + WIDTH - 2 * s, Y + 8 * s],
      [X + WIDTH + 4 * s, Y + 10 * s],
      [X + WIDTH + 4 * s, Y + HEIGHT - 6 * s],
      [X + WIDTH - 2 * s, Y + HEIGHT - 8 * s],
    ], 3);
    for (let i = 0; i < 5; i++) {
      ellipse(g, HIGHLIGHT, X + 10 * s, Y + (12 + i * 16) * s, 18 * s, 10 * s, 3);
    }
    // A label strip on the cover.
    roundRect(g, HIGHLIGHT, X + 28 * s, Y + 26 * s, 46 * s, 18 * s, 4 * s, 3);

    g.setInteractive(
      new Phaser.Geom.Rectangle(X - 4, Y - 4, WIDTH + 12, HEIGHT + 8),
      Phaser.Geom.Rectangle.Contains,
    ).on(
      "pointerdown",
      (
        _pointer: Phaser.Input.Pointer,
        _localX: number,
        _localY: number,
        event: Phaser.Types.Input.EventData,
      ) => {
        onClick();
        // Opening the notebook shouldn't also set down what's in hand.
        event.stopPropagation();
      },
    );
  }
}
