import Phaser from "phaser";
import { INK } from "../palette";
import { darker, poly } from "./ink";

// A square sticky note centered on (0, 0), `size` across: a flat sheet with
// its bottom corner curling up a little, and a few scribble lines that stand
// in for writing too small to read on the wall.
export function drawStickyNote(
  g: Phaser.GameObjects.Graphics,
  size: number,
  color: number,
  scribbles = true,
) {
  const h = size / 2;
  const curl = size * 0.16;
  // Scales up from the wall note, but stops at the bench's usual outline
  // weight so a big note doesn't get a cartoonishly thick border.
  const ink = Math.min(6, Math.max(3, size / 24));

  poly(g, color, [
    [-h, -h],
    [h, -h],
    [h, h - curl],
    [h - curl, h],
    [-h, h],
  ], ink);
  // The curled-up corner, a shade darker.
  poly(g, darker(color, 28), [
    [h, h - curl],
    [h - curl, h - curl],
    [h - curl, h],
  ], ink * 0.75);

  if (!scribbles) return;
  g.lineStyle(Math.min(5, Math.max(2, size / 30)), INK, 1);
  for (let i = 0; i < 3; i++) {
    const y = -h + size * (0.28 + i * 0.2);
    g.lineBetween(-h + size * 0.16, y + 2, h - size * (i === 2 ? 0.4 : 0.22), y - 2);
  }
}
