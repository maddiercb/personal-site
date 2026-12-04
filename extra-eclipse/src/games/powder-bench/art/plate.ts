import Phaser from "phaser";
import { PLATE_COLUMNS, PLATE_ROWS, type Well } from "../model/WellPlateModel";
import { ellipse, roundRect } from "./ink";
import { seeded } from "./well";

// The spot plate at its normal size on the bench. The close-up draws the
// same plate scaled up.
export const PLATE_WIDTH = 190;
export const PLATE_HEIGHT = 80;
const WELL_RADIUS = 10;

const PORCELAIN = 0xf7f7f4;
const EMPTY_WELL = 0xe1e5e8;
const MILKY = 0xdedcd2;
const BIT_EDGE = 0x9da3a8;

function mix(a: number, b: number, amount: number) {
  const from = Phaser.Display.Color.IntegerToColor(a);
  const to = Phaser.Display.Color.IntegerToColor(b);
  const channel = (x: number, y: number) => Math.round(x + (y - x) * amount);
  return Phaser.Display.Color.GetColor(
    channel(from.red, to.red),
    channel(from.green, to.green),
    channel(from.blue, to.blue),
  );
}

// The color of a well's contents. Something dissolved in it turns the water
// a clearer, paler shade: a solution. Something that didn't dissolve clouds
// it toward milky. (Real solutions of these powders are colorless; the
// shift is there so you can tell at a glance something's in the well.)
export function wellColor(well: Well) {
  let color = well.liquid.color;
  if (well.dissolved.length) color = mix(color, 0xffffff, 0.45);
  if (well.undissolved.length) color = mix(color, MILKY, 0.6);
  return color;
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

// The plate with its top-left corner at (left, top), at `scale`, with each
// well showing what's in it.
export function drawPlate(
  g: Phaser.GameObjects.Graphics,
  left: number,
  top: number,
  scale: number,
  cells: Array<Well | null>,
) {
  // Keep the outline weight readable whether the plate is small or blown up.
  const ink = Math.min(6, 3 + scale);
  roundRect(g, PORCELAIN, left, top, PLATE_WIDTH * scale, PLATE_HEIGHT * scale, 14 * scale, ink + 2);
  cells.forEach((well, i) => {
    const c = cellCenter(i, scale);
    const r = cellRadius(scale);
    const cx = left + c.x;
    const cy = top + c.y;
    ellipse(g, well ? wellColor(well) : EMPTY_WELL, cx, cy, r * 2, r * 2, ink);
    if (well) drawBits(g, well, i, cx, cy, r, scale);
  });
}

// Undissolved powder: little grains floating in the well, in the powder's
// own color. Seeded per well so they hold still between redraws.
function drawBits(
  g: Phaser.GameObjects.Graphics,
  well: Well,
  cell: number,
  cx: number,
  cy: number,
  r: number,
  scale: number,
) {
  well.undissolved.forEach((powder, n) => {
    const random = seeded(cell * 97 + powder.name.length * 13 + n);
    for (let k = 0; k < 12; k++) {
      const angle = random() * Math.PI * 2;
      const distance = Math.sqrt(random()) * r * 0.68;
      const size = (1.5 + random() * 1.5) * scale;
      const x = cx + Math.cos(angle) * distance;
      const y = cy + Math.sin(angle) * distance;
      g.fillStyle(powder.fill, 1).fillRect(x - size / 2, y - size / 2, size, size);
      g.lineStyle(Math.max(1, scale / 2), BIT_EDGE, 1).strokeRect(x - size / 2, y - size / 2, size, size);
    }
  });
}
