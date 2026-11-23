import Phaser from "phaser";
import { GLASS, HIGHLIGHT, INK_WIDTH } from "../palette";
import { line, poly, rect } from "./ink";

// A beaker with its base centered on (cx, baseY). Shared by the playable
// Beaker and the decorative ones on the shelf.
export function drawBeaker(
  g: Phaser.GameObjects.Graphics,
  cx: number,
  baseY: number,
  w: number,
  h: number,
) {
  const left = cx - w / 2;
  const top = baseY - h;

  rect(g, GLASS, left, top, w, h);

  // Pour spout on the left of the rim.
  poly(g, GLASS, [
    [left - 6, top - 6],
    [left - 22, top - 16],
    [left - 6, top + 8],
  ]);
  rect(g, GLASS, left - 8, top - 8, w + 16, 14);

  // A shine streak, no outline: reads as glass rather than as a stripe.
  g.fillStyle(HIGHLIGHT, 1).fillRoundedRect(left + 12, top + 18, 9, h - 40, 4);

  // Volume marks up the right side.
  const marks = 4;
  for (let i = 1; i <= marks; i++) {
    const y = baseY - (h * i) / (marks + 1);
    const length = i % 2 === 0 ? w * 0.3 : w * 0.18;
    line(g, [[left + w - 12 - length, y], [left + w - 12, y]], INK_WIDTH / 2);
  }
}
