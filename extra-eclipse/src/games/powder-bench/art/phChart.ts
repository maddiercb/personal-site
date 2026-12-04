import Phaser from "phaser";
import { phColor } from "../data/ph";
import { INK } from "../palette";
import { rect } from "./ink";

export const POSTER_PAPER = 0xfbf8ef;
export const PH_STEPS = 15; // 0 through 14

// A pH color chart: a sheet of paper with a row of swatches, one per whole
// pH, acid on the left to base on the right. Used by the poster on the wall
// and its close-up. Returns where each swatch's middle is, so callers can
// label them.
export function drawPhChart(
  g: Phaser.GameObjects.Graphics,
  left: number,
  top: number,
  width: number,
  height: number,
  swatchTop: number,
  swatchHeight: number,
  ink: number,
) {
  rect(g, POSTER_PAPER, left, top, width, height, ink + 1);

  const margin = width * 0.05;
  const swatchWidth = (width - margin * 2) / PH_STEPS;
  const centers: number[] = [];
  for (let ph = 0; ph < PH_STEPS; ph++) {
    const x = left + margin + ph * swatchWidth;
    g.fillStyle(phColor(ph), 1).fillRect(x, swatchTop, swatchWidth, swatchHeight);
    centers.push(x + swatchWidth / 2);
  }
  // One outline around the whole row, with thin lines between swatches, so
  // it reads as a single printed scale.
  g.lineStyle(Math.max(1, ink / 2), INK, 1);
  for (let ph = 1; ph < PH_STEPS; ph++) {
    const x = left + margin + ph * swatchWidth;
    g.lineBetween(x, swatchTop, x, swatchTop + swatchHeight);
  }
  g.lineStyle(ink, INK, 1).strokeRect(left + margin, swatchTop, width - margin * 2, swatchHeight);
  return { centers, swatchWidth };
}

// A pushpin holding a corner of the poster to the wall.
export function drawPin(g: Phaser.GameObjects.Graphics, x: number, y: number, r: number) {
  g.fillStyle(0xe2483d, 1).fillCircle(x, y, r);
  g.lineStyle(Math.max(2, r / 2.5), INK, 1).strokeCircle(x, y, r);
}
