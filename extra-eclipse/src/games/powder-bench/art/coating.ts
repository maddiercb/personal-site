import Phaser from "phaser";
import type { Sample } from "../data/samples";
import { INK } from "../palette";
import { darker } from "./ink";
import { seeded } from "./well";

const SPECK = 0xb9b9b2;

// A lumpy crust of powder over a splint's tip, the rectangle from (left, top)
// that's `length` long and `thickness` thick. Uses the first powder's color
// and adds every powder's texture, so a mixed coating looks mixed.
export function drawCoating(
  g: Phaser.GameObjects.Graphics,
  coating: Sample[],
  left: number,
  top: number,
  length: number,
  thickness: number,
) {
  if (!coating.length) return;

  // A little proud of the wood on every side, so it reads as stuck on.
  const pad = 4;
  const x = left - pad;
  const y = top - pad;
  const w = length + pad;
  const h = thickness + pad * 2;

  g.fillStyle(coating[0].fill, 1).fillRoundedRect(x, y, w, h, 6);

  coating.forEach((sample, i) => {
    const random = seeded(sample.name.length * 31 + i);
    for (let n = 0; n < 9; n++) {
      const px = x + 4 + random() * (w - 8);
      const py = y + 3 + random() * (h - 6);
      if (sample.texture === "crystal") {
        g.fillStyle(0xffffff, 1).fillRect(px - 2, py - 2, 4, 4);
        g.lineStyle(1.5, SPECK, 1).strokeRect(px - 2, py - 2, 4, 4);
      } else if (sample.texture === "chalky") {
        g.fillStyle(darker(sample.fill, 16), 1).fillEllipse(px, py, 7, 5);
      } else {
        g.fillStyle(SPECK, 1).fillCircle(px, py, 1.3);
      }
    }
  });

  g.lineStyle(3, INK, 1).strokeRoundedRect(x, y, w, h, 6);
}
