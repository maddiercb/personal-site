import Phaser from "phaser";
import type { Sample } from "../data/samples";
import { INK } from "../palette";
import { darker, ellipse } from "./ink";

export const WELL_RADIUS = 56;
const POWDER_RADIUS = 44;

const WELL_RIM = 0xdfe3e6;
const SPECK = 0xc4c4bd;
const CRYSTAL_EDGE = 0xaeb3b8;

// A small seeded random generator, so each well's speckles land in the same
// places every time the box opens instead of shimmering.
export function seeded(seed: number) {
  let t = seed + 0x6d2b79f5;
  return () => {
    t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// A random point inside the powder, kept clear of the edge.
function pointIn(random: () => number, radius: number): [number, number] {
  const angle = random() * Math.PI * 2;
  const distance = Math.sqrt(random()) * radius;
  return [Math.cos(angle) * distance, Math.sin(angle) * distance];
}

// One round well of powder, centered on (0, 0).
export function drawWell(
  g: Phaser.GameObjects.Graphics,
  sample: Sample,
  seed: number,
) {
  ellipse(g, WELL_RIM, 0, 0, WELL_RADIUS * 2, WELL_RADIUS * 2, 4);
  ellipse(g, sample.fill, 0, 0, POWDER_RADIUS * 2, POWDER_RADIUS * 2, 3);

  const random = seeded(seed);
  const inner = POWDER_RADIUS - 8;

  if (sample.texture === "crystal") {
    // Little faceted grains: diamonds with a pale gray edge, not full ink,
    // so they read as texture rather than as objects.
    for (let i = 0; i < 10; i++) {
      const [x, y] = pointIn(random, inner);
      const size = 4 + random() * 4;
      const points = [
        new Phaser.Math.Vector2(x, y - size),
        new Phaser.Math.Vector2(x + size, y),
        new Phaser.Math.Vector2(x, y + size),
        new Phaser.Math.Vector2(x - size, y),
      ];
      g.fillStyle(0xffffff, 1).fillPoints(points, true);
      g.lineStyle(2, CRYSTAL_EDGE, 1).strokePoints(points, true);
    }
  } else if (sample.texture === "powder") {
    g.fillStyle(SPECK, 1);
    for (let i = 0; i < 28; i++) {
      const [x, y] = pointIn(random, inner);
      g.fillCircle(x, y, 1.2 + random() * 1.3);
    }
  } else {
    // Chalky: soft lumps a shade darker than the powder, no outlines.
    g.fillStyle(darker(sample.fill, 14), 1);
    for (let i = 0; i < 4; i++) {
      const [x, y] = pointIn(random, inner - 6);
      g.fillEllipse(x, y, 14 + random() * 12, 9 + random() * 7);
    }
    g.fillStyle(SPECK, 1);
    for (let i = 0; i < 8; i++) {
      const [x, y] = pointIn(random, inner);
      g.fillCircle(x, y, 1.5);
    }
  }

  // Redraw the powder's edge so the texture never pokes over it.
  g.lineStyle(3, INK, 1).strokeCircle(0, 0, POWDER_RADIUS);
}
