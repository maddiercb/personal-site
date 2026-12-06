import Phaser from "phaser";
import type { Sample } from "../data/samples";
import { INK } from "../palette";
import { cellCenter, cellRadius, drawBits } from "./plate";
import { seeded } from "./well";

// One well fizzing, as the art needs it. `intensity` (0 to 1) is how hard
// it's bubbling right now; `elapsed` is seconds since it started, which
// drives the animation; `fade` (0 to 1) is how far the `fading` grains have
// fizzed away.
export type FizzingWell = {
  cell: number;
  intensity: number;
  elapsed: number;
  fade: number;
  fading: Sample[];
};

const BUBBLE = 0xffffff;

// Bubbles of carbon dioxide in the wells of a plate whose top-left corner is
// at (left, top), at `scale`. Seen from above, a bubble shows up somewhere
// in the well, swells as it rises, and pops, and a new one starts somewhere
// else. Harder fizzing means more of them, faster. With `still` (reduced
// motion) they're drawn as a fixed scatter instead, thinning out the same
// way as the fizz dies down.
export function drawFizzing(
  g: Phaser.GameObjects.Graphics,
  left: number,
  top: number,
  scale: number,
  wells: FizzingWell[],
  still: boolean,
) {
  g.clear();
  for (const well of wells) {
    const c = cellCenter(well.cell, scale);
    const cx = left + c.x;
    const cy = top + c.y;
    const r = cellRadius(scale);

    // The grains or heap that are reacting, fading as they're used up.
    drawBits(g, well.fading, well.cell, cx, cy, r, scale, 1 - well.fade);

    // Steeper than linear, so a hard fizz looks far busier than a weak one.
    const count = Math.round(1 + Math.pow(well.intensity, 1.3) * 28);
    for (let i = 0; i < count; i++) {
      const seed = well.cell * 1009 + i * 31;
      const timing = seeded(seed);
      const period = 0.3 + timing() * 0.5 - well.intensity * 0.15;
      const offset = timing();
      const cycles = still ? 0 : well.elapsed / period + offset;
      const round = Math.floor(cycles);
      // How far through its life this bubble is: 0 just appeared, 1 popped.
      const life = still ? 0.3 + offset * 0.6 : cycles - round;
      const spot = seeded(seed + round * 7919);
      const angle = spot() * Math.PI * 2;
      const distance = Math.sqrt(spot()) * r * 0.72;
      const x = cx + Math.cos(angle) * distance;
      const y = cy + Math.sin(angle) * distance;
      const size = scale * (0.9 + spot() * 1.1) * (0.5 + life * 1.1);
      const ink = Math.max(0.75, scale * 0.35);
      if (life > 0.88 && !still) {
        // Popping: just a broken ring.
        g.lineStyle(ink, INK, 0.6);
        g.beginPath();
        g.arc(x, y, size * 1.1, 0, Math.PI * 1.3);
        g.strokePath();
        continue;
      }
      g.fillStyle(BUBBLE, 0.95).fillCircle(x, y, size);
      g.lineStyle(ink, INK, 0.8).strokeCircle(x, y, size);
    }
  }
}
