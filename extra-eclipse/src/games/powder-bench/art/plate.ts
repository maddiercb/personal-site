import Phaser from "phaser";
import {
  PLATE_COLUMNS,
  PLATE_ROWS,
  type Well,
  type WellPlateModel,
} from "../model/WellPlateModel";
import { darker, ellipse, mix, roundRect } from "./ink";
import { drawPhStrip } from "./phStrip";
import { seeded } from "./well";

// The spot plate at its normal size on the bench. The close-up draws the
// same plate scaled up.
export const PLATE_WIDTH = 190;
export const PLATE_HEIGHT = 80;
const WELL_RADIUS = 10;

// A pH strip standing in a well, at the plate's normal size. It's drawn
// upright, like a splint in a well: pad down in the liquid, the rest
// sticking up toward the back of the plate.
const STRIP_LENGTH = 46;
const STRIP_WIDTH = 8;

const PORCELAIN = 0xf7f7f4;
const EMPTY_WELL = 0xe1e5e8;
const MILKY = 0xdedcd2;
const BIT_EDGE = 0x9da3a8;
const GLINT = 0xffffff;
const SPECK = 0x6f6a62;

// One well partway through changing, while it's being stirred: drawn
// `t` of the way (0 to 1) from what's in the model toward `to`.
export type WellBlend = { cell: number; to: Well; t: number };

// The color of a well's contents. Something dissolved in it turns the water
// a clearer, paler shade: a solution. Something that didn't dissolve clouds
// it toward milky. (Real solutions of these powders are colorless; the
// shift is there so you can tell at a glance something's in the well.)
export function wellColor(well: Well) {
  if (!well.liquid) return EMPTY_WELL;
  let color = well.liquid.color;
  // Carbonates that fizzed in acid are dissolved salts now, too.
  if (well.dissolved.length || well.reacted.length) color = mix(color, 0xffffff, 0.45);
  if (well.undissolved.length) color = mix(color, MILKY, 0.6);
  return color;
}

// Nothing stirred in yet, not even a dirty splint: just the liquid.
function isFresh(well: Well) {
  return (
    well.liquid !== null &&
    !well.dissolved.length &&
    !well.undissolved.length &&
    !well.reacted.length &&
    !well.contaminated
  );
}

// The center of well `i`, relative to the plate's top-left corner.
export function cellCenter(i: number, scale: number) {
  const column = i % PLATE_COLUMNS;
  const row = Math.floor(i / PLATE_COLUMNS);
  return {
    x: (PLATE_WIDTH / PLATE_COLUMNS) * (column + 0.5) * scale,
    y: (PLATE_HEIGHT / PLATE_ROWS) * (row + 0.5) * scale,
  };
}

export function cellRadius(scale: number) {
  return WELL_RADIUS * scale;
}

// Where the pad end of a strip standing in well `i` sits, relative to the
// plate's top-left corner: a little below the well's middle.
function stripEnd(i: number, scale: number) {
  const c = cellCenter(i, scale);
  return { x: c.x, y: c.y + cellRadius(scale) * 0.4 };
}

// The area a strip standing in well `i` covers, relative to the plate's
// top-left corner, padded a little so it's easy to click.
export function stripBounds(i: number, scale: number) {
  const end = stripEnd(i, scale);
  const pad = 4 * scale;
  const w = STRIP_WIDTH * scale + pad * 2;
  const h = STRIP_LENGTH * scale + pad;
  return new Phaser.Geom.Rectangle(end.x - w / 2, end.y - STRIP_LENGTH * scale, w, h);
}

// The plate with its top-left corner at (left, top), at `scale`, with each
// well showing what's in it and any pH strip standing in it. `blend`, if
// given, shows one well mid-change.
export function drawPlate(
  g: Phaser.GameObjects.Graphics,
  left: number,
  top: number,
  scale: number,
  plate: WellPlateModel,
  blend?: WellBlend,
) {
  const cells = plate.cells;
  // Keep the outline weight readable whether the plate is small or blown up.
  const ink = Math.min(6, 3 + scale);
  roundRect(g, PORCELAIN, left, top, PLATE_WIDTH * scale, PLATE_HEIGHT * scale, 14 * scale, ink + 2);
  cells.forEach((well, i) => {
    const c = cellCenter(i, scale);
    const r = cellRadius(scale);
    const cx = left + c.x;
    const cy = top + c.y;

    if (!well) {
      ellipse(g, EMPTY_WELL, cx, cy, r * 2, r * 2, ink);
      return;
    }

    const changing = blend?.cell === i ? blend : null;
    const t = changing?.t ?? 0;
    const color = changing
      ? mix(wellColor(well), wellColor(changing.to), t)
      : wellColor(well);
    ellipse(g, color, cx, cy, r * 2, r * 2, ink);

    // Dry powder tipped in from a scoop: a little heap in the bottom.
    if (well.powder.length) drawHeap(g, well, i, cx, cy, r, scale);

    // Grains already in the well, then any arriving, fading in as it's
    // stirred.
    drawBits(g, well.undissolved, i, cx, cy, r, scale, 1);
    if (changing) {
      const arriving = changing.to.undissolved.filter(
        (powder) => !well.undissolved.includes(powder),
      );
      drawBits(g, arriving, i, cx, cy, r, scale, t, well.undissolved.length);
    }

    // Fresh water gets a glint, so plain water is easy to tell from a clear
    // solution. It fades out as something is stirred in.
    if (isFresh(well)) {
      const glint = changing && !isFresh(changing.to) ? 1 - t : 1;
      drawGlint(g, cx, cy, r, scale, glint);
    }
  });

  // Strips after all the wells, so one standing in a front well can lean
  // over the well behind it. Front row last: it's nearer.
  plate.strips.forEach((strip, i) => {
    if (!strip) return;
    const end = stripEnd(i, scale);
    drawPhStrip(
      g,
      strip,
      [left + end.x, top + end.y],
      -Math.PI / 2,
      STRIP_LENGTH * scale,
      STRIP_WIDTH * scale,
      Math.max(2, ink / 2),
    );
  });
}

// A heap of dry powder in an otherwise empty well: a soft mound in the
// first powder's color, finely speckled with every powder's texture
// (sparkly for crystals, shaded for the rest). A contaminated heap gets a
// few dark specks: traces of something that doesn't belong.
function drawHeap(
  g: Phaser.GameObjects.Graphics,
  well: Well,
  cell: number,
  cx: number,
  cy: number,
  r: number,
  scale: number,
) {
  const ink = Math.max(1.5, scale * 0.6);
  const hy = cy + r * 0.1;
  const w = r * 1.4;
  const h = r * 1.05;
  g.fillStyle(well.powder[0].fill, 1).fillEllipse(cx, hy, w, h);
  // A shaded lower edge, so it reads as a mound and not a flat disc.
  g.fillStyle(darker(well.powder[0].fill, 22), 1).fillEllipse(cx, hy + h * 0.18, w * 0.8, h * 0.45);
  g.fillStyle(well.powder[0].fill, 1).fillEllipse(cx, hy - h * 0.06, w * 0.78, h * 0.6);
  g.lineStyle(ink, BIT_EDGE, 1).strokeEllipse(cx, hy, w, h);
  well.powder.forEach((powder, n) => {
    const random = seeded(cell * 41 + powder.name.length * 11 + n);
    const speck = powder.texture === "crystal" ? 0xffffff : darker(powder.fill, 28);
    for (let k = 0; k < 16; k++) {
      const angle = random() * Math.PI * 2;
      const distance = Math.sqrt(random()) * 0.42;
      const size = scale * (0.6 + random() * 0.6);
      g.fillStyle(speck, 1).fillCircle(cx + Math.cos(angle) * distance * w, hy + Math.sin(angle) * distance * h, size);
    }
  });
  if (well.contaminated) {
    const random = seeded(cell * 53 + 7);
    g.fillStyle(SPECK, 1);
    for (let k = 0; k < 5; k++) {
      const angle = random() * Math.PI * 2;
      const distance = Math.sqrt(random()) * r * 0.45;
      g.fillCircle(cx + Math.cos(angle) * distance, cy + r * 0.1 + Math.sin(angle) * distance, scale * 0.9);
    }
  }
}

// A curved highlight near the top-left of the water, and a small sparkle
// beside it: light catching a clean surface.
function drawGlint(
  g: Phaser.GameObjects.Graphics,
  cx: number,
  cy: number,
  r: number,
  scale: number,
  alpha: number,
) {
  if (alpha <= 0) return;
  g.lineStyle(Math.max(1.5, scale * 1.1), GLINT, alpha);
  g.beginPath();
  g.arc(cx, cy, r * 0.62, Phaser.Math.DegToRad(195), Phaser.Math.DegToRad(250));
  g.strokePath();

  // A four-point sparkle: two crossed, tapering strokes.
  const sx = cx + r * 0.3;
  const sy = cy - r * 0.32;
  const arm = r * 0.22;
  g.fillStyle(GLINT, alpha);
  g.fillTriangle(sx - arm, sy, sx + arm, sy, sx, sy - arm * 0.25);
  g.fillTriangle(sx - arm, sy, sx + arm, sy, sx, sy + arm * 0.25);
  g.fillTriangle(sx, sy - arm, sx, sy + arm, sx - arm * 0.25, sy);
  g.fillTriangle(sx, sy - arm, sx, sy + arm, sx + arm * 0.25, sy);
}

// Undissolved powder: little grains floating in the well, in the powder's
// own color. Seeded per well and powder so they hold still between redraws.
// `offset` is the powder's position among the well's grains once settled,
// so grains fading in land where they'll stay.
export function drawBits(
  g: Phaser.GameObjects.Graphics,
  powders: Well["undissolved"],
  cell: number,
  cx: number,
  cy: number,
  r: number,
  scale: number,
  alpha: number,
  offset = 0,
) {
  if (alpha <= 0) return;
  powders.forEach((powder, n) => {
    const random = seeded(cell * 97 + powder.name.length * 13 + n + offset);
    for (let k = 0; k < 12; k++) {
      const angle = random() * Math.PI * 2;
      const distance = Math.sqrt(random()) * r * 0.68;
      const size = (1.5 + random() * 1.5) * scale;
      const x = cx + Math.cos(angle) * distance;
      const y = cy + Math.sin(angle) * distance;
      g.fillStyle(powder.fill, alpha).fillRect(x - size / 2, y - size / 2, size, size);
      g.lineStyle(Math.max(1, scale / 2), BIT_EDGE, alpha).strokeRect(x - size / 2, y - size / 2, size, size);
    }
  });
}
