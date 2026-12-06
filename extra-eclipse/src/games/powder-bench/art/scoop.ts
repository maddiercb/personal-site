import Phaser from "phaser";
import type { Sample } from "../data/samples";
import { INK, METAL, METAL_DARK } from "../palette";
import { drawCoating } from "./coating";
import { ellipse, poly, rect } from "./ink";
import { seeded } from "./well";

export const SCOOP_LENGTH = 170;
export const SCOOP_BOWL_HEIGHT = 20;
const HANDLE_HEIGHT = 8;
const BOWL_LENGTH = 46;
const RESIDUE_EDGE = 0x9da3a8;
// The middle of the bowl, from the scoop's left end.
export const BOWL_X = BOWL_LENGTH / 2 - 2;

// Specks of each leftover powder in the bowl, with all of its residue still
// on. Fewer show as it's wiped off.
export const RESIDUE_SPECKS = 7;

// How many specks of each leftover powder show with `traces` (0 to 1) of
// the residue left: at least one until it's all gone.
export function specksLeft(traces: number) {
  return Math.ceil(RESIDUE_SPECKS * traces);
}

// A small steel lab scoop lying flat: a long thin handle with a narrow,
// curved scoop at the left end. (x, y) is the middle of its base, like an
// object's origin. Shared by the scoop you carry and the ones lying in their
// box. `powder`, if given, is heaped in the bowl. `residue` is what's left
// stuck in the bowl from powders it has tipped out, and `traces` how much
// of it (0 to 1) hasn't been wiped off.
export function drawScoop(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  powder: Sample | null = null,
  residue: Sample[] = [],
  traces = 1,
) {
  const left = x - SCOOP_LENGTH / 2;
  const mid = y - SCOOP_BOWL_HEIGHT / 2;
  rect(g, METAL, left + BOWL_LENGTH - 6, mid - HANDLE_HEIGHT / 2, SCOOP_LENGTH - BOWL_LENGTH + 6, HANDLE_HEIGHT, 4);
  // The bowl: long and rounded, with its hollow shown darker.
  poly(g, METAL, [
    [left + 6, mid - SCOOP_BOWL_HEIGHT / 2 + 3],
    [left + BOWL_LENGTH, mid - 5],
    [left + BOWL_LENGTH, mid + 5],
    [left + 6, mid + SCOOP_BOWL_HEIGHT / 2 - 3],
    [left, mid],
  ], 4);
  const bowlX = left + BOWL_X;
  ellipse(g, METAL_DARK, bowlX, mid, BOWL_LENGTH - 18, SCOOP_BOWL_HEIGHT - 10, 2);

  // Leftover specks in the hollow, in each leftover powder's color. Under a
  // fresh heap they're hidden, as they would be.
  residue.forEach((sample, i) => {
    const random = seeded(sample.name.length * 17 + i);
    for (let n = 0; n < specksLeft(traces); n++) {
      const sx = bowlX - 12 + random() * 24;
      const sy = mid - 3 + random() * 6;
      g.fillStyle(sample.fill, 1).fillRect(sx - 2, sy - 2, 4, 4);
      g.lineStyle(1, RESIDUE_EDGE, 1).strokeRect(sx - 2, sy - 2, 4, 4);
    }
  });

  if (powder) {
    // A little heap, mounded up past the hollow, with the powder's texture.
    g.fillStyle(powder.fill, 1).fillEllipse(bowlX, mid - 2, 36, 17);
    drawCoating(g, [powder], bowlX - 12, mid - 6, 22, 4);
    g.lineStyle(2, INK, 1).strokeEllipse(bowlX, mid - 2, 36, 17);
  }
}
