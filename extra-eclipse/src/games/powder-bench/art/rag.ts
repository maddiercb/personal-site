import Phaser from "phaser";
import { INK, METAL, METAL_DARK } from "../palette";
import { ellipse, poly, tube, type Pt } from "./ink";

const TOWEL = 0xf3efe4;
const TOWEL_SHADE = 0xe1dccd;
const STRIPE_RED = 0xd8574a;
const STRIPE_BLUE = 0x7fa7d9;

// A cotton dish towel hung over a hook on the wall: the hook's little round
// plate, then the towel folded over it, its back half hanging full length
// and its front half a flap folded over the top, both with the classic
// stripes near the hem. (x, hookY) is the hook. `width` and `length` are
// the towel's widest point and how far it hangs below the hook.
export function drawRag(
  g: Phaser.GameObjects.Graphics,
  x: number,
  hookY: number,
  width: number,
  length: number,
) {
  // The hook's wall plate and the tip of the hook, peeking out above the
  // fold.
  ellipse(g, METAL, x, hookY - 6, 20, 20, 4);
  tube(g, METAL_DARK, [[x, hookY - 6], [x, hookY + 4]], 6);

  const top = hookY + 4;
  const half = width / 2;
  // Gathered where it hangs on the hook, falling open below.
  const neck = half * 0.7;

  // The back half: hangs the full length, hem a little uneven.
  const backBottom = top + length;
  const back: Pt[] = [
    [x - neck, top],
    [x + neck, top],
    [x + half, backBottom - 4],
    [x - half + 4, backBottom + 2],
  ];
  poly(g, TOWEL_SHADE, back, 4);
  stripes(g, back, [0.72, 0.8], 0.04);

  // The front flap, folded over the hook: shorter, so the back's hem and
  // stripes show below it.
  const flapBottom = top + length * 0.6;
  const flap: Pt[] = [
    [x - neck - 2, top - 4],
    [x + neck + 2, top - 4],
    [x + half - 6, flapBottom],
    [x - half + 2, flapBottom + 4],
  ];
  poly(g, TOWEL, flap, 4);
  stripes(g, flap, [0.66, 0.79], 0.06);

  // A couple of soft creases where the cloth bunches at the hook.
  g.lineStyle(2, INK, 0.5);
  g.lineBetween(x - 6, top + 6, x - 14, top + 46);
  g.lineBetween(x + 7, top + 8, x + 12, top + 38);

  // A few loose threads along the front hem, the "rag" part.
  g.lineStyle(2, INK, 0.8);
  for (const t of [0.2, 0.45, 0.7]) {
    const [hx, hy] = along(flap[3], flap[2], t);
    g.lineBetween(hx, hy, hx + 2, hy + 7);
  }
}

// Two stripes across a four-sided cloth panel (top-left, top-right,
// bottom-right, bottom-left): one red, one blue, each a band `thickness`
// of the panel's height, starting `at` (0 is the top, 1 the bottom).
function stripes(g: Phaser.GameObjects.Graphics, panel: Pt[], at: number[], thickness: number) {
  const [tl, tr, br, bl] = panel;
  at.forEach((start, i) => {
    const end = start + thickness;
    poly(g, i === 0 ? STRIPE_RED : STRIPE_BLUE, [
      along(tl, bl, start),
      along(tr, br, start),
      along(tr, br, end),
      along(tl, bl, end),
    ], 2);
  });
}

function along(a: Pt, b: Pt, t: number): Pt {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
