import Phaser from "phaser";
import type { Sample } from "../data/samples";
import { INK, METAL, METAL_DARK } from "../palette";
import { drawCoating } from "./coating";
import { ellipse, poly, rect } from "./ink";

export const SCOOP_LENGTH = 170;
export const SCOOP_BOWL_HEIGHT = 20;
const HANDLE_HEIGHT = 8;
const BOWL_LENGTH = 46;

// A small steel lab scoop lying flat: a long thin handle with a narrow,
// curved scoop at the left end. (x, y) is the middle of its base, like an
// object's origin. Shared by the scoop you carry and the ones lying in their
// box. `powder`, if given, is heaped in the bowl.
export function drawScoop(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  powder: Sample | null = null,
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
  const bowlX = left + BOWL_LENGTH / 2 - 2;
  ellipse(g, METAL_DARK, bowlX, mid, BOWL_LENGTH - 18, SCOOP_BOWL_HEIGHT - 10, 2);

  if (powder) {
    // A little heap, mounded up past the hollow, with the powder's texture.
    g.fillStyle(powder.fill, 1).fillEllipse(bowlX, mid - 2, 36, 17);
    drawCoating(g, [powder], bowlX - 12, mid - 6, 22, 4);
    g.lineStyle(2, INK, 1).strokeEllipse(bowlX, mid - 2, 36, 17);
  }
}
