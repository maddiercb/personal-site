import Phaser from "phaser";
import { HIGHLIGHT, INK } from "../palette";

const PADDING_X = 16;
const PADDING_Y = 8;
const ARROW = 10;

// A small label that pops up above something to say what it is: an ink
// bubble with light text and a little arrow pointing down at the thing.
// One per scene; show() moves it, hide() puts it away.
export class Tooltip extends Phaser.GameObjects.Container {
  private bubble: Phaser.GameObjects.Graphics;
  private label: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, depth: number) {
    super(scene, 0, 0);
    this.bubble = scene.add.graphics();
    this.label = scene.add
      .text(0, 0, "", {
        fontFamily: "DynaPuff, system-ui, sans-serif",
        fontSize: "26px",
        color: `#${HIGHLIGHT.toString(16)}`,
      })
      .setOrigin(0.5, 1);
    this.add([this.bubble, this.label]);
    this.setDepth(depth).setVisible(false);
    scene.add.existing(this);
  }

  // Show `text` with the arrow's tip at (x, y).
  show(text: string, x: number, y: number) {
    this.label.setText(text).setPosition(0, -ARROW - PADDING_Y);
    const w = this.label.width + PADDING_X * 2;
    const h = this.label.height + PADDING_Y * 2;
    this.bubble
      .clear()
      .fillStyle(INK, 0.92)
      .fillRoundedRect(-w / 2, -ARROW - h, w, h, 10)
      .fillTriangle(-ARROW, -ARROW - 1, ARROW, -ARROW - 1, 0, 0);
    this.setPosition(x, y).setVisible(true);
  }

  hide() {
    this.setVisible(false);
  }
}
