import Phaser from "phaser";
import { ellipse, poly, roundRect } from "../art/ink";
import { HIGHLIGHT, NOTEBOOK } from "../palette";

const X = 1790;
const Y = 14;
const WIDTH = 90;
const HEIGHT = 86;

// A little spiral notebook in the top-right corner. Part of the game's UI
// rather than the bench, so it sits above everything and always works.
export class NotebookIcon {
  constructor(scene: Phaser.Scene, onClick: () => void, depth: number) {
    const g = scene.add.graphics().setDepth(depth);

    roundRect(g, NOTEBOOK, X + 10, Y, WIDTH - 10, HEIGHT, 8, 5);
    // The page edges peeking out on the right.
    poly(g, HIGHLIGHT, [
      [X + WIDTH - 2, Y + 8],
      [X + WIDTH + 4, Y + 10],
      [X + WIDTH + 4, Y + HEIGHT - 6],
      [X + WIDTH - 2, Y + HEIGHT - 8],
    ], 3);
    for (let i = 0; i < 5; i++) {
      ellipse(g, HIGHLIGHT, X + 10, Y + 12 + i * 16, 18, 10, 3);
    }
    // A label strip on the cover.
    roundRect(g, HIGHLIGHT, X + 28, Y + 26, 46, 18, 4, 3);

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
