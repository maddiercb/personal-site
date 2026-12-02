import Phaser from "phaser";
import { burnerTop } from "../layout";
import type { BurnerModel } from "../model/BurnerModel";
import type { GasValveModel } from "../model/GasValveModel";
import { INK } from "../palette";

// What the flame looks like at each gas level (SPEC.md → Gas valve).
// Index = level; level 0 has no flame.
const FLAMES = [
  null,
  // 1: small, lazy, yellow-tipped
  { height: 70, width: 38, lift: 0, outer: 0xffc04d, inner: 0xfff1a8, sway: 7 },
  // 2: steady blue with an inner cone (the right one)
  { height: 110, width: 34, lift: 0, outer: 0x8fc8ff, inner: 0x3d6fd9, sway: 3 },
  // 3: tall and roaring, lifting off the barrel
  { height: 170, width: 42, lift: 12, outer: 0x8fc8ff, inner: 0x3d6fd9, sway: 6 },
];

// The flame on top of the burner, drawn in the same ink-and-flat-color style
// as everything else, and flickering a little every frame.
export class Flame {
  private art: Phaser.GameObjects.Graphics;
  private time = 0;
  private reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  constructor(
    scene: Phaser.Scene,
    private burner: BurnerModel,
    private gas: GasValveModel,
    depth: number,
  ) {
    this.art = scene.add.graphics().setDepth(depth);
  }

  // Call every frame with the milliseconds since the last one.
  update(delta: number) {
    this.art.clear();
    const look = FLAMES[this.gas.level];
    if (!this.burner.lit || !look) return;

    // With reduced motion the flame holds still.
    if (!this.reducedMotion) this.time += delta / 1000;

    const top = burnerTop();
    const flicker = 1 + Math.sin(this.time * 17) * 0.05 + Math.sin(this.time * 31) * 0.03;
    const baseY = top.y - look.lift;

    this.drawTeardrop(top.x, baseY, look.width, look.height * flicker, look.sway, look.outer, 5);
    this.drawTeardrop(top.x, baseY, look.width * 0.5, look.height * 0.45 * flicker, look.sway * 0.5, look.inner, 3);
  }

  // A flame shape: wide and round at the base, narrowing to a tip that sways.
  private drawTeardrop(
    x: number,
    baseY: number,
    width: number,
    height: number,
    sway: number,
    fill: number,
    inkWidth: number,
  ) {
    const steps = 14;
    const tipShift = Math.sin(this.time * 6) * sway;
    const side = (sign: number) => {
      const points: Phaser.Math.Vector2[] = [];
      for (let i = 0; i <= steps; i++) {
        const v = i / steps; // 0 at the base, 1 at the tip
        // Fullest a little above the base, then tapering to a point.
        const half = (width / 2) * Math.sin(Math.PI * Math.min(1, 0.35 + v * 0.65)) ** 0.8;
        points.push(new Phaser.Math.Vector2(x + sign * half + tipShift * v * v, baseY - v * height));
      }
      return points;
    };
    const outline = [...side(-1), ...side(1).reverse()];
    this.art.fillStyle(fill, 1).fillPoints(outline, true);
    this.art.lineStyle(inkWidth, INK, 1).strokePoints(outline, true);
  }
}
