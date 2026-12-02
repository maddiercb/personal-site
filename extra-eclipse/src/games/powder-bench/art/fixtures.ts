import Phaser from "phaser";
import {
  COLORS_BOX,
  COUNTER_LIP_BOTTOM,
  SCIOLY_BOX,
  depthScale,
  type Box,
} from "../layout";
import {
  BIN,
  BOX_COLORS,
  BOX_SCIOLY,
  HIGHLIGHT,
  HOSE,
  INK,
  METAL,
  METAL_DARK,
  NOTEBOOK,
  SALMON,
  STICK,
  VALVE_HANDLE,
  WOOD,
  WOOD_DARK,
  WOOD_LIGHT,
} from "../palette";
import { drawBeaker } from "./beaker";
import { curve, ellipse, line, poly, rect, roundRect, tube } from "./ink";

// Everything on and under the bench that doesn't move yet. As Phase 3 and 4
// make things interactive (the valve, faucet, drawer, boxes), each one moves
// out of here into its own class in objects/.

const LABEL_FONT = "DynaPuff, system-ui, sans-serif";

function label(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  size: number,
  color = "#1a1a1a",
) {
  return scene.add
    .text(x, y, text, {
      fontFamily: LABEL_FONT,
      fontSize: `${size}px`,
      fontStyle: "600",
      color,
    })
    .setOrigin(0.5);
}

export function drawFixtures(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics) {
  drawStickyNote(g);
  drawSink(g);
  drawGasLine(g);
  drawSplintBox(scene, g);
  drawNotebook(scene, g);
  drawShelves(scene, g);
  drawTrashBay(g);
  drawDrawer(g);
}

function drawStickyNote(g: Phaser.GameObjects.Graphics) {
  poly(g, SALMON, [
    [1592, 196],
    [1664, 188],
    [1672, 258],
    [1600, 266],
  ], 4);
  for (const y of [214, 230, 246]) {
    line(g, [[1606, y + 2], [1650, y - 3]], 3);
  }
}

function drawSink(g: Phaser.GameObjects.Graphics) {
  // The opening is cut into the counter, so it's a trapezoid like the counter.
  poly(g, METAL, [
    [1540, 440],
    [1770, 440],
    [1800, 590],
    [1520, 590],
  ]);
  poly(g, METAL_DARK, [
    [1560, 454],
    [1752, 454],
    [1776, 576],
    [1544, 576],
  ], 4);
  ellipse(g, METAL, 1660, 556, 34, 14, 4);

  // Gooseneck faucet rising from the back of the sink.
  tube(g, METAL, [
    [1655, 452],
    [1655, 330],
    ...curve([1655, 330], [1655, 296], [1690, 296]),
    ...curve([1690, 296], [1725, 296], [1725, 334]),
    [1725, 352],
  ], 14);
  // The lever handle and the water stream change with the faucet's state, so
  // they're drawn by objects/Faucet.ts, not here.
}

function drawGasLine(g: Phaser.GameObjects.Graphics) {
  // Wall valve: a plate, a stub down to the counter, and the handle.
  roundRect(g, METAL, 1466, 286, 70, 70, 10);
  tube(g, METAL_DARK, [[1501, 356], [1501, 396]], 14);
  tube(g, VALVE_HANDLE, [[1501, 320], [1572, 320]], 16);
  ellipse(g, METAL_DARK, 1501, 320, 26, 26, 4);

  // Rubber hose across the counter to the burner's inlet.
  tube(g, HOSE, curve([1501, 398], [1470, 560], [1338, 556]), 14);

  // Bunsen burner, scaled for how far back it sits.
  const baseY = 590;
  const s = depthScale(baseY);
  const cx = 1300;
  ellipse(g, METAL_DARK, cx, baseY, 176 * s, 40 * s);
  rect(g, METAL, cx - 20 * s, baseY - 236 * s, 40 * s, 230 * s);
  // Air collar near the bottom of the barrel (decorative in v1).
  rect(g, METAL_DARK, cx - 27 * s, baseY - 78 * s, 54 * s, 32 * s, 4);
  ellipse(g, INK, cx - 8 * s, baseY - 62 * s, 10 * s, 10 * s, 2);
  tube(g, METAL, [[cx + 20 * s, baseY - 34 * s], [1338, 556]], 10);
}

function drawSplintBox(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics) {
  // Open top first, so the sticks can stand in it and the front can cover
  // their feet.
  poly(g, WOOD_DARK, [
    [374, 414],
    [596, 414],
    [584, 440],
    [360, 440],
  ]);

  const sticks: Array<[number, number, number]> = [
    [392, 352, -4],
    [418, 338, 2],
    [446, 360, -2],
    [472, 344, 5],
    [500, 356, 0],
    [528, 340, -3],
    [556, 362, 3],
  ];
  for (const [x, top, lean] of sticks) {
    poly(g, STICK, [
      [x + lean, top],
      [x + lean + 12, top],
      [x + 12, 436],
      [x, 436],
    ], 4);
  }

  rect(g, WOOD, 360, 440, 224, 78);
  label(scene, 472, 479, "STIX", 34);
}

function drawNotebook(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics) {
  // Lying flat on the counter, so its far edge is narrower.
  poly(g, NOTEBOOK, [
    [656, 596],
    [842, 596],
    [860, 704],
    [636, 704],
  ]);
  for (let i = 0; i < 6; i++) {
    const t = (i + 0.5) / 6;
    ellipse(g, HIGHLIGHT, 656 - 20 * t, 596 + 108 * t, 16, 12, 3);
  }
  label(scene, 752, 650, "Notes", 34, "#f2f3f4");
}

function drawShelves(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics) {
  const top = COUNTER_LIP_BOTTOM + 20;
  rect(g, WOOD_DARK, 20, top, 580, 300);

  // Upper shelf board: the playable beaker starts on it (SPOTS "upper-shelf").
  rect(g, WOOD, 20, 900, 580, 16);
  drawBeaker(g, 340, 900, 72, 96);
  drawBeaker(g, 450, 900, 60, 78);
  drawBeaker(g, 540, 900, 50, 66);

  // Powder box holder on the lower shelf: two slots, one box each.
  rect(g, WOOD_LIGHT, 60, 936, 500, 124);
  rect(g, WOOD_DARK, 74, 948, 228, 112, 4);
  rect(g, WOOD_DARK, 318, 948, 228, 112, 4);
  drawPowderBox(scene, g, COLORS_BOX, BOX_COLORS, "COLORS");
  drawPowderBox(scene, g, SCIOLY_BOX, BOX_SCIOLY, "SCIOLY");
}

function drawPowderBox(
  scene: Phaser.Scene,
  g: Phaser.GameObjects.Graphics,
  box: Box,
  color: number,
  name: string,
) {
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  rect(g, color, box.x, box.y, box.width, box.height);
  rect(g, HIGHLIGHT, cx - 70, cy - 21, 140, 42, 4);
  label(scene, cx, cy, name, 26);
}

function drawTrashBay(g: Phaser.GameObjects.Graphics) {
  const top = COUNTER_LIP_BOTTOM + 20;
  rect(g, WOOD_DARK, 660, top, 500, 300);

  poly(g, BIN, [
    [792, 860],
    [1028, 860],
    [1008, 1080],
    [812, 1080],
  ]);
  // Ribs follow the can's taper: [x at top, x at bottom].
  const ribs: Array<[number, number]> = [[852, 862], [910, 910], [968, 958]];
  for (const [topX, bottomX] of ribs) {
    line(g, [[topX, 876], [bottomX, 1080]], 4);
  }
  // Lid, tipped open toward the back.
  rect(g, METAL_DARK, 778, 836, 264, 28);
  poly(g, BIN, [
    [800, 836],
    [1020, 836],
    [990, 796],
    [830, 796],
  ], 4);
}

function drawDrawer(g: Phaser.GameObjects.Graphics) {
  roundRect(g, WOOD_LIGHT, 1220, COUNTER_LIP_BOTTOM + 20, 680, 210, 10);
  tube(g, METAL, [[1480, 870], [1640, 870]], 14);
  ellipse(g, METAL_DARK, 1480, 870, 18, 18, 4);
  ellipse(g, METAL_DARK, 1640, 870, 18, 18, 4);

  // Cupboard doors below the drawer run off the bottom of the frame.
  roundRect(g, WOOD_LIGHT, 1220, 1000, 330, 110, 10);
  roundRect(g, WOOD_LIGHT, 1570, 1000, 330, 110, 10);
  ellipse(g, METAL_DARK, 1520, 1040, 16, 16, 4);
  ellipse(g, METAL_DARK, 1600, 1040, 16, 16, 4);
}
