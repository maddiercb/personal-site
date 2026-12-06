import Phaser from "phaser";
import { INK, METAL, METAL_DARK } from "../palette";
import { ellipse, poly, tube, type Pt } from "./ink";

const TOWEL = 0xf3efe4;
const TOWEL_SHADE = 0xe1dccd;
const STRIPE_RED = 0xd8574a;
const STRIPE_BLUE = 0x7fa7d9;

// A cotton dish towel hung by its middle on a wall hook: the hook's little
// round plate, then the towel draped over the hook, so its top comes to a
// point there and slopes down to each side before it hangs straight. The
// back half hangs full length; the front half is a shorter flap folded
// over. Both have the classic stripes near the hem. (x, hookY) is the hook.
// `width` and `length` are the towel's width and how far it hangs below
// the hook.
export function drawRag(
  g: Phaser.GameObjects.Graphics,
  x: number,
  hookY: number,
  width: number,
  length: number,
) {
  // The hook's wall plate, peeking out above the towel.
  ellipse(g, METAL, x, hookY - 8, 20, 20, 4);
  tube(g, METAL_DARK, [[x, hookY - 8], [x, hookY + 2]], 6);

  const peak = hookY + 2;
  const half = width / 2;
  // How far below the hook the top edge reaches the sides: the slope of
  // the cloth falling away from the hook.
  const shoulder = peak + width * 0.32;

  // The back half: hangs the full length, hem a little uneven.
  const backBottom = peak + length;
  const back = {
    peak: [x, peak] as Pt,
    left: [x - half, shoulder] as Pt,
    right: [x + half, shoulder - 2] as Pt,
    bottomRight: [x + half + 3, backBottom - 4] as Pt,
    bottomLeft: [x - half + 1, backBottom + 2] as Pt,
  };
  poly(g, TOWEL_SHADE, [back.peak, back.right, back.bottomRight, back.bottomLeft, back.left], 4);
  stripes(g, back, [0.76, 0.84], 0.05);

  // The front flap, folded over the hook: shorter, so the back's hem and
  // stripes show below it. A touch narrower, and its peak sits just in
  // front of the back's.
  const flapBottom = peak + length * 0.62;
  const flap = {
    peak: [x, peak - 2] as Pt,
    left: [x - half + 3, shoulder + 2] as Pt,
    right: [x + half - 3, shoulder] as Pt,
    bottomRight: [x + half - 5, flapBottom] as Pt,
    bottomLeft: [x - half + 2, flapBottom + 4] as Pt,
  };
  poly(g, TOWEL, [flap.peak, flap.right, flap.bottomRight, flap.bottomLeft, flap.left], 4);
  stripes(g, flap, [0.62, 0.78], 0.09);

  // Soft creases running down from the hook, where the cloth bunches.
  g.lineStyle(2, INK, 0.5);
  g.lineBetween(x - 3, peak + 8, x - 12, peak + 52);
  g.lineBetween(x + 4, peak + 10, x + 10, peak + 40);

  // A few loose threads along the front hem, the "rag" part.
  g.lineStyle(2, INK, 0.8);
  for (const t of [0.2, 0.45, 0.7]) {
    const [hx, hy] = along(flap.bottomLeft, flap.bottomRight, t);
    g.lineBetween(hx, hy, hx + 2, hy + 7);
  }
}

type Panel = { left: Pt; right: Pt; bottomRight: Pt; bottomLeft: Pt };

// Two stripes across the hanging part of a cloth panel (below its sloped
// top): one red, one blue, each a band `thickness` of that part's height,
// starting `at` (0 is the shoulders, 1 the hem).
function stripes(g: Phaser.GameObjects.Graphics, panel: Panel, at: number[], thickness: number) {
  const { left, right, bottomRight, bottomLeft } = panel;
  at.forEach((start, i) => {
    const end = start + thickness;
    poly(g, i === 0 ? STRIPE_RED : STRIPE_BLUE, [
      along(left, bottomLeft, start),
      along(right, bottomRight, start),
      along(right, bottomRight, end),
      along(left, bottomLeft, end),
    ], 2);
  });
}

function along(a: Pt, b: Pt, t: number): Pt {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
