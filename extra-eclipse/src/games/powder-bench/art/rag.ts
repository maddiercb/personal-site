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
// the hook. `detail` scales the small parts (the hook, creases, threads,
// outlines) for the close-up, where the towel is drawn much bigger.
export function drawRag(
  g: Phaser.GameObjects.Graphics,
  x: number,
  hookY: number,
  width: number,
  length: number,
  detail = 1,
) {
  const d = detail;
  const ink = Math.min(6, 4 * d);
  // The hook's wall plate, peeking out above the towel.
  ellipse(g, METAL, x, hookY - 8 * d, 20 * d, 20 * d, ink);
  tube(g, METAL_DARK, [[x, hookY - 8 * d], [x, hookY + 2 * d]], 6 * d);

  const back = backPanel(x, hookY, width, length);
  const { peak, shoulder } = back;
  const half = width / 2;
  poly(g, TOWEL_SHADE, ragOutline(x, hookY, width, length), ink);
  stripes(g, back, [0.76, 0.84], 0.05, ink);

  // The front flap, folded over the hook: shorter, so the back's hem and
  // stripes show below it. A touch narrower, and its peak sits just in
  // front of the back's.
  const flapBottom = peak + length * 0.62;
  const flap = {
    peak: [x, peak - 2 * d] as Pt,
    left: [x - half + 3 * d, shoulder + 2 * d] as Pt,
    right: [x + half - 3 * d, shoulder] as Pt,
    bottomRight: [x + half - 5 * d, flapBottom] as Pt,
    bottomLeft: [x - half + 2 * d, flapBottom + 4 * d] as Pt,
  };
  poly(g, TOWEL, [flap.peak, flap.right, flap.bottomRight, flap.bottomLeft, flap.left], ink);
  stripes(g, flap, [0.62, 0.78], 0.09, ink);

  // Soft creases running down from the hook, where the cloth bunches.
  g.lineStyle(2 * Math.min(d, 2), INK, 0.5);
  g.lineBetween(x - 3 * d, peak + 8 * d, x - 12 * d, peak + 52 * d);
  g.lineBetween(x + 4 * d, peak + 10 * d, x + 10 * d, peak + 40 * d);

  // A few loose threads along the front hem, the "rag" part.
  g.lineStyle(2 * Math.min(d, 2), INK, 0.8);
  for (const t of [0.2, 0.45, 0.7]) {
    const [hx, hy] = along(flap.bottomLeft, flap.bottomRight, t);
    g.lineBetween(hx, hy, hx + 2 * d, hy + 7 * d);
  }
}

// The back half of the towel: it hangs the full length, hem a little
// uneven. `shoulder` is how far below the hook the top edge reaches the
// sides: the slope of the cloth falling away from the hook.
function backPanel(x: number, hookY: number, width: number, length: number) {
  const peak = hookY + 2;
  const half = width / 2;
  const shoulder = peak + width * 0.32;
  const bottom = peak + length;
  return {
    peak,
    shoulder,
    top: [x, peak] as Pt,
    left: [x - half, shoulder] as Pt,
    right: [x + half, shoulder - 2] as Pt,
    bottomRight: [x + half + 3, bottom - 4] as Pt,
    bottomLeft: [x - half + 1, bottom + 2] as Pt,
  };
}

// The towel's whole outline (its back half; the front flap sits inside
// it), for drawing and for telling whether a point is on the cloth.
export function ragOutline(x: number, hookY: number, width: number, length: number): Pt[] {
  const b = backPanel(x, hookY, width, length);
  return [b.top, b.right, b.bottomRight, b.bottomLeft, b.left];
}

type Panel = { left: Pt; right: Pt; bottomRight: Pt; bottomLeft: Pt };

// Two stripes across the hanging part of a cloth panel (below its sloped
// top): one red, one blue, each a band `thickness` of that part's height,
// starting `at` (0 is the shoulders, 1 the hem).
function stripes(g: Phaser.GameObjects.Graphics, panel: Panel, at: number[], thickness: number, ink: number) {
  const { left, right, bottomRight, bottomLeft } = panel;
  at.forEach((start, i) => {
    const end = start + thickness;
    poly(g, i === 0 ? STRIPE_RED : STRIPE_BLUE, [
      along(left, bottomLeft, start),
      along(right, bottomRight, start),
      along(right, bottomRight, end),
      along(left, bottomLeft, end),
    ], ink / 2);
  });
}

function along(a: Pt, b: Pt, t: number): Pt {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
