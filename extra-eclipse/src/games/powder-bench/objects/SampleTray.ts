import Phaser from "phaser";
import { darker, poly, rect } from "../art/ink";
import { drawWell, WELL_RADIUS } from "../art/well";
import type { Sample } from "../data/samples";
import { HIGHLIGHT } from "../palette";

const SPACING = 150;
const PADDING = 50;
const TRAY_INSERT = 0xf4f6f7;

// An open sample box, seen from above: its lid tipped back, and a plastic
// insert of round wells, one powder per well. Centered on its (x, y).
export class SampleTray extends Phaser.GameObjects.Container {
  // Each well's middle, relative to the tray's (x, y).
  private readonly wells: { sample: Sample; x: number; y: number }[] = [];
  // The box and its open lid, relative to the tray's (x, y).
  private readonly bounds: Phaser.Geom.Rectangle;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    samples: Sample[],
    name: string,
    color: number,
    onPick: (sample: Sample) => void,
    // Called with a sample and the top-middle of its well (in the scene)
    // when the pointer moves onto a well, and with null when it leaves.
    onHover: ((sample: Sample | null, x: number, y: number) => void) | undefined,
    // What's written by each well. Numbered from 1 if not given.
    labels: string[] = samples.map((_, i) => String(i + 1)),
    columns = 5,
  ) {
    super(scene, x, y);

    const rows = Math.ceil(samples.length / columns);
    const insertWidth = columns * SPACING;
    const insertHeight = rows * SPACING;
    const boxWidth = insertWidth + PADDING * 2;
    const boxHeight = insertHeight + PADDING * 2;
    const left = -boxWidth / 2;
    const top = -boxHeight / 2;

    this.bounds = new Phaser.Geom.Rectangle(left, top - 90, boxWidth, boxHeight + 90);
    const box = scene.add.graphics();

    // The lid, opened back and away from you, so it shows as a strip above
    // the box that narrows toward the top.
    poly(box, darker(color), [
      [left, top],
      [left + boxWidth, top],
      [left + boxWidth - 40, top - 90],
      [left + 40, top - 90],
    ]);
    rect(box, color, left, top, boxWidth, boxHeight);
    rect(box, TRAY_INSERT, -insertWidth / 2, -insertHeight / 2, insertWidth, insertHeight, 4);

    const lidLabel = scene.add
      .text(0, top - 45, name, {
        fontFamily: "DynaPuff, system-ui, sans-serif",
        fontSize: "38px",
        fontStyle: "600",
        color: `#${HIGHLIGHT.toString(16)}`,
      })
      .setOrigin(0.5);

    this.add([box, lidLabel]);

    samples.forEach((sample, i) => {
      const column = i % columns;
      const row = Math.floor(i / columns);
      const wellX = -insertWidth / 2 + SPACING * (column + 0.5);
      const wellY = -insertHeight / 2 + SPACING * (row + 0.5);

      const well = scene.add.container(wellX, wellY);
      const art = scene.add.graphics();
      drawWell(art, sample, i + 1);
      const number = scene.add
        .text(-WELL_RADIUS - 4, -WELL_RADIUS - 4, labels[i], {
          fontFamily: "DynaPuff, system-ui, sans-serif",
          fontSize: "22px",
          fontStyle: "600",
          color: "#1a1a1a",
        })
        .setOrigin(0.5);
      well.add([art, number]);

      // Same hit-area rule as the beaker: a Container has no size, so it
      // gets an explicit shape, in coordinates relative to its own (0, 0).
      well.setInteractive(
        new Phaser.Geom.Circle(0, 0, WELL_RADIUS),
        Phaser.Geom.Circle.Contains,
      );
      this.wells.push({ sample, x: wellX, y: wellY });
      // Stopped here so that if onPick closes the box, the same click
      // doesn't go on to the scene and set down what's in hand.
      well.on(
        "pointerdown",
        (
          _pointer: Phaser.Input.Pointer,
          _localX: number,
          _localY: number,
          event: Phaser.Types.Input.EventData,
        ) => {
          event.stopPropagation();
          onPick(sample);
        },
      );
      if (onHover) {
        well.on("pointerover", () =>
          onHover(sample, this.x + wellX, this.y + wellY - WELL_RADIUS),
        );
        well.on("pointerout", () => onHover(null, 0, 0));
      }

      this.add(well);
    });

    scene.add.existing(this);
  }

  // The powder whose well (x, y) in the scene is in, or null.
  sampleAt(x: number, y: number) {
    const well = this.wells.find(
      (w) => Phaser.Math.Distance.Between(x, y, this.x + w.x, this.y + w.y) <= WELL_RADIUS,
    );
    return well?.sample ?? null;
  }

  // Whether (x, y) in the scene is on the box or its lid.
  onTray(x: number, y: number) {
    return this.bounds.contains(x - this.x, y - this.y);
  }

  // The top-middle of a powder's well in the scene, where its hover label
  // goes.
  wellTop(sample: Sample) {
    const well = this.wells.find((w) => w.sample === sample)!;
    return { x: this.x + well.x, y: this.y + well.y - WELL_RADIUS };
  }
}
