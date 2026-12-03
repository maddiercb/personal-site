import Phaser from "phaser";
import { ellipse, line, roundRect } from "../art/ink";
import type { Sample } from "../data/samples";
import { HIGHLIGHT } from "../palette";

const WIDTH = 760;
const HEIGHT = 900;
const LINE_GAP = 46;
const FIRST_LINE = 150; // from the top of the page
const MARGIN = 110; // from the left edge

const PAPER = 0xfbf8ee;
const RULE = 0xa9c4e8;
const MARGIN_RULE = 0xe8898f;

const HANDWRITING = '"Hi Melody", "DynaPuff", system-ui, sans-serif';

// An open notebook page, centered on its (x, y): lined paper with a spiral
// along the top. For now it's static: a list of the powders you'll be
// testing. Later it becomes where you write down results.
export class NotebookPage extends Phaser.GameObjects.Container {
  constructor(scene: Phaser.Scene, x: number, y: number, samples: Sample[]) {
    super(scene, x, y);

    const left = -WIDTH / 2;
    const top = -HEIGHT / 2;
    const g = scene.add.graphics();

    roundRect(g, PAPER, left, top, WIDTH, HEIGHT, 10, 6);

    // Ruled lines, and the red margin line.
    for (let y = top + FIRST_LINE; y < top + HEIGHT - 20; y += LINE_GAP) {
      g.lineStyle(2, RULE, 1).lineBetween(left + 8, y, left + WIDTH - 8, y);
    }
    g.lineStyle(3, MARGIN_RULE, 1).lineBetween(left + MARGIN, top + 50, left + MARGIN, top + HEIGHT - 8);

    // The spiral binding along the top edge.
    for (let x = left + 40; x < left + WIDTH - 20; x += 46) {
      ellipse(g, HIGHLIGHT, x, top, 16, 30, 4);
    }
    line(g, [[left + 30, top + 14], [left + WIDTH - 30, top + 14]], 2);

    this.add(g);

    const write = (text: string, tx: number, ty: number, size: number) =>
      scene.add
        .text(tx, ty, text, {
          fontFamily: HANDWRITING,
          fontSize: `${size}px`,
          color: "#2b2f4a",
        })
        .setOrigin(0, 1);

    this.add(write("Powders", left + MARGIN + 16, top + FIRST_LINE - 6, 52));
    samples.forEach((sample, i) => {
      const lineY = top + FIRST_LINE + LINE_GAP * (i + 1);
      this.add(write(`${i + 1}.`, left + 40, lineY - 6, 34));
      this.add(write(sample.name, left + MARGIN + 16, lineY - 6, 34));
    });

    // Clicks on the page stay on the page instead of reaching the backdrop
    // behind it, which would close the notebook.
    this.setInteractive(
      new Phaser.Geom.Rectangle(left, top - 16, WIDTH, HEIGHT + 16),
      Phaser.Geom.Rectangle.Contains,
    ).on(
      "pointerdown",
      (
        _pointer: Phaser.Input.Pointer,
        _localX: number,
        _localY: number,
        event: Phaser.Types.Input.EventData,
      ) => event.stopPropagation(),
    );

    scene.add.existing(this);
  }
}
