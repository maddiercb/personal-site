import Phaser from "phaser";
import { drawPhChart, drawPin } from "../art/phChart";

const WIDTH = 1440;
const HEIGHT = 560;
const SWATCH_TOP = -HEIGHT / 2 + 150;
const SWATCH_HEIGHT = 200;
const FONT = "DynaPuff, system-ui, sans-serif";

// The pH poster opened big over the bench, centered on its (x, y), so you
// can read it and hold a developed strip up against its swatches.
export class PhPoster extends Phaser.GameObjects.Container {
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);

    const art = scene.add.graphics();
    const { centers } = drawPhChart(
      art,
      -WIDTH / 2,
      -HEIGHT / 2,
      WIDTH,
      HEIGHT,
      SWATCH_TOP,
      SWATCH_HEIGHT,
      6,
    );
    drawPin(art, -WIDTH / 2 + 30, -HEIGHT / 2 + 30, 14);
    drawPin(art, WIDTH / 2 - 30, -HEIGHT / 2 + 30, 14);
    this.add(art);

    const write = (text: string, x: number, y: number, size: number) =>
      this.add(
        scene.add
          .text(x, y, text, {
            fontFamily: FONT,
            fontSize: `${size}px`,
            fontStyle: "600",
            color: "#1a1a1a",
          })
          .setOrigin(0.5),
      );

    write("pH SCALE", 0, -HEIGHT / 2 + 75, 60);
    const numbersY = SWATCH_TOP + SWATCH_HEIGHT + 40;
    centers.forEach((cx, ph) => write(String(ph), cx, numbersY, 36));
    const wordsY = numbersY + 70;
    write("← ACID", (centers[0] + centers[6]) / 2, wordsY, 34);
    write("NEUTRAL", centers[7], wordsY, 34);
    write("BASE →", (centers[8] + centers[14]) / 2, wordsY, 34);

    // Clicks on the poster stay on it instead of reaching the backdrop
    // behind, which would close it.
    this.setInteractive(
      new Phaser.Geom.Rectangle(-WIDTH / 2, -HEIGHT / 2, WIDTH, HEIGHT),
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
