import Phaser from "phaser";
import {
  BURNER,
  BURNER_INLET,
  COUNTER_BACK_Y,
  GAS_VALVE,
  MYSTERY_BOX,
  HOSE_PATH,
  COUNTER_LIP_BOTTOM,
  PH_BOX,
  PH_POSTER,
  SCIOLY_BOX,
  SPLINT_BOX,
  TRASH_BAY,
  DISH_BIN,
  depthScale,
  type Box,
} from "../layout";
import {
  BIN,
  BOX_MYSTERY,
  BOX_PH,
  BOX_SCIOLY,
  HIGHLIGHT,
  HOSE,
  INK,
  METAL,
  METAL_DARK,
  STICK,
  WOOD,
  WOOD_DARK,
  WOOD_LIGHT,
} from "../palette";

const DISH_TUB = 0x9fc7d4;
const DISH_WATER = 0xd9eef3;
import { drawBeaker } from "./beaker";
import { DRY_PAD } from "../data/ph";
import { drawPhChart, drawPin } from "./phChart";
import { curve, darker, ellipse, line, poly, rect, roundRect, tube } from "./ink";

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
  drawSink(g);
  drawGasLine(g);
  drawSplintBox(scene, g);
  drawPhBox(scene, g);
  drawPhPoster(scene, g);
  drawShelves(scene, g);
  drawTrashBay(g);
  drawDrawer(g);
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
  const { x: vx, y: vy } = GAS_VALVE;
  roundRect(g, METAL, vx - 35, vy - 34, 70, 70, 10);
  tube(g, METAL_DARK, [[vx, vy + 36], [vx, COUNTER_BACK_Y - 4]], 14);
  // The handle turns with the gas level, so objects/GasValve.ts draws it.

  // Rubber hose across the counter to the burner's inlet.
  tube(g, HOSE, curve(...HOSE_PATH), 14);

  // Bunsen burner, scaled for how far back it sits.
  const baseY = BURNER.baseY;
  const s = depthScale(baseY);
  const cx = BURNER.x;
  ellipse(g, METAL_DARK, cx, baseY, 176 * s, 40 * s);
  rect(g, METAL, cx - 20 * s, baseY - BURNER.barrelHeight * s, 40 * s, (BURNER.barrelHeight - 6) * s);
  // Air collar near the bottom of the barrel (decorative in v1).
  rect(g, METAL_DARK, cx - 27 * s, baseY - 78 * s, 54 * s, 32 * s, 4);
  ellipse(g, INK, cx - 8 * s, baseY - 62 * s, 10 * s, 10 * s, 2);
  tube(g, METAL, [[cx + 20 * s, baseY - 34 * s], [BURNER_INLET.x, BURNER_INLET.y]], 10);
}

function drawSplintBox(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics) {
  const { x, y, width, height } = SPLINT_BOX;
  const rimY = y + 74;
  const right = x + width;

  // The open top, seen from above. Its far edge is pulled in a little, like
  // the counter's, so the box sits in the same perspective.
  poly(g, WOOD_DARK, [
    [x + 16, y + 12],
    [right, y + 12],
    [right - 14, rimY],
    [x, rimY],
  ]);

  // Sticks lying flat in a loose pile, drawn back to front so each row
  // overlaps the one behind it: [left end, right end, y, tilt].
  const sticks: Array<[number, number, number, number]> = [
    [384, 572, 418, -2],
    [396, 590, 424, 3],
    [378, 560, 430, 1],
    [404, 586, 436, -3],
    [382, 574, 441, 2],
    [392, 588, 447, -1],
    [372, 556, 452, 2],
    [398, 582, 457, -2],
  ];
  for (const [left, end, stickY, tilt] of sticks) {
    poly(g, STICK, [
      [left, stickY],
      [end, stickY + tilt],
      [end, stickY + tilt + 9],
      [left, stickY + 9],
    ], 3);
  }

  rect(g, WOOD, x, rimY, width - 14, height - (rimY - y));
  label(scene, x + (width - 14) / 2, rimY + (height - (rimY - y)) / 2, "STIX", 34);
}

// A small box of pH strips, open at the top, with a few strips showing. Same
// perspective as the splint box.
function drawPhBox(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics) {
  const { x, y, width, height } = PH_BOX;
  const rimY = y + 50;
  const right = x + width;

  poly(g, darker(BOX_PH, 50), [
    [x + 10, y + 8],
    [right, y + 8],
    [right - 10, rimY],
    [x, rimY],
  ]);

  // Strips lying in a loose stack, pad end on the left: [left, y, tilt].
  const strips: Array<[number, number, number]> = [
    [x + 22, y + 18, -2],
    [x + 16, y + 26, 2],
    [x + 26, y + 34, -1],
  ];
  for (const [left, stripY, tilt] of strips) {
    const end = left + 104;
    poly(g, 0xfcfcf8, [
      [left, stripY],
      [end, stripY + tilt],
      [end, stripY + tilt + 8],
      [left, stripY + 8],
    ], 3);
    poly(g, DRY_PAD, [
      [left, stripY],
      [left + 22, stripY + tilt * 0.2],
      [left + 22, stripY + tilt * 0.2 + 8],
      [left, stripY + 8],
    ], 3);
  }

  rect(g, BOX_PH, x, rimY, width - 10, height - (rimY - y));
  label(scene, x + (width - 10) / 2, rimY + (height - (rimY - y)) / 2, "pH", 32);
}

// The pH poster on the wall: a small version of the chart that opens big
// when clicked (objects/PhPoster.ts). Too small here for the numbers.
function drawPhPoster(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics) {
  const { x, y, width, height } = PH_POSTER;
  drawPhChart(g, x, y, width, height, y + 58, 50, 4);
  drawPin(g, x + 12, y + 12, 6);
  drawPin(g, x + width - 12, y + 12, 6);
  label(scene, x + width / 2, y + 32, "pH", 30);
  label(scene, x + 30, y + height - 18, "acid", 16);
  label(scene, x + width - 30, y + height - 18, "base", 16);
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
  drawPowderBox(scene, g, MYSTERY_BOX, BOX_MYSTERY, "MYSTERY");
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
  rect(g, WOOD_DARK, TRASH_BAY.x, TRASH_BAY.y, TRASH_BAY.width, TRASH_BAY.height);

  // The trash can, at the left of the bay, leaving room for the dish tub.
  const dx = -108;
  poly(g, BIN, [
    [792 + dx, 860],
    [1028 + dx, 860],
    [1008 + dx, 1080],
    [812 + dx, 1080],
  ]);
  // Ribs follow the can's taper: [x at top, x at bottom].
  const ribs: Array<[number, number]> = [[852, 862], [910, 910], [968, 958]];
  for (const [topX, bottomX] of ribs) {
    line(g, [[topX + dx, 876], [bottomX + dx, 1080]], 4);
  }
  // Lid, tipped open toward the back.
  rect(g, METAL_DARK, 778 + dx, 836, 264, 28);
  poly(g, BIN, [
    [800 + dx, 836],
    [1020 + dx, 836],
    [990 + dx, 796],
    [830 + dx, 796],
  ], 4);

  drawDishBin(g);
}

// A low plastic tub for dirty dishes, seen from above and in front: its
// open top, then its front wall.
function drawDishBin(g: Phaser.GameObjects.Graphics) {
  const { x, y, width, height } = DISH_BIN;
  const rimY = y + 50;
  poly(g, darker(DISH_TUB, 40), [
    [x + 12, y + 14],
    [x + width - 12, y + 14],
    [x + width, rimY],
    [x, rimY],
  ]);
  // Soapy water in the bottom, so it reads as dishes and not trash.
  ellipse(g, DISH_WATER, x + width / 2, rimY - 12, width - 50, 26, 3);
  rect(g, DISH_TUB, x, rimY, width, height - (rimY - y));
  line(g, [[x + 20, rimY + 22], [x + width - 20, rimY + 22]], 3);
}

function drawDrawer(g: Phaser.GameObjects.Graphics) {
  // The drawer itself opens and closes, so objects/Drawer.ts draws it. Its
  // opening stays here, dark, for when the drawer is pulled out.
  rect(g, WOOD_DARK, 1220, COUNTER_LIP_BOTTOM + 20, 680, 210);

  // Cupboard doors below the drawer run off the bottom of the frame.
  roundRect(g, WOOD_LIGHT, 1220, 1000, 330, 110, 10);
  roundRect(g, WOOD_LIGHT, 1570, 1000, 330, 110, 10);
  ellipse(g, METAL_DARK, 1520, 1040, 16, 16, 4);
  ellipse(g, METAL_DARK, 1600, 1040, 16, 16, 4);
}
