import Phaser from "phaser";
import {
  BACK_LEFT,
  BACK_RIGHT,
  CABINET_BOTTOM,
  COUNTER_BACK_Y,
  COUNTER_FRONT_Y,
  COUNTER_LIP_BOTTOM,
  GAME_HEIGHT,
  GAME_WIDTH,
} from "../layout";
import {
  COUNTER,
  COUNTER_EDGE,
  SIDE_WALL,
  TILE,
  WALL,
  WOOD,
  WOOD_DARK,
  METAL_DARK,
} from "../palette";
import { ellipse, line, poly, rect } from "./ink";

// The static room: cabinets, walls, backsplash, counter, and the
// under-counter base. Drawn once; nothing here moves. Painter's order:
// whatever is drawn later covers what's drawn earlier.
export function drawRoom(g: Phaser.GameObjects.Graphics) {
  drawWalls(g);
  drawCounter(g);
  drawUpperCabinets(g);
  rect(g, WOOD, 0, COUNTER_LIP_BOTTOM, GAME_WIDTH, GAME_HEIGHT - COUNTER_LIP_BOTTOM);
}

function drawWalls(g: Phaser.GameObjects.Graphics) {
  rect(g, WALL, BACK_LEFT, CABINET_BOTTOM, BACK_RIGHT - BACK_LEFT, COUNTER_BACK_Y - CABINET_BOTTOM);

  // Side walls run from the frame edge back to the back wall, so their bottom
  // edges line up with the counter's slanted sides.
  poly(g, SIDE_WALL, [
    [0, CABINET_BOTTOM],
    [BACK_LEFT, CABINET_BOTTOM],
    [BACK_LEFT, COUNTER_BACK_Y],
    [0, COUNTER_FRONT_Y],
  ]);
  poly(g, SIDE_WALL, [
    [BACK_RIGHT, CABINET_BOTTOM],
    [GAME_WIDTH, CABINET_BOTTOM],
    [GAME_WIDTH, COUNTER_FRONT_Y],
    [BACK_RIGHT, COUNTER_BACK_Y],
  ]);

  // One row of backsplash tile along the back of the counter.
  const tileTop = COUNTER_BACK_Y - 70;
  rect(g, TILE, BACK_LEFT, tileTop, BACK_RIGHT - BACK_LEFT, 70, 4);
  for (let x = BACK_LEFT + 90; x < BACK_RIGHT; x += 90) {
    line(g, [[x, tileTop], [x, COUNTER_BACK_Y]], 3);
  }
  line(g, [[BACK_LEFT, tileTop + 35], [BACK_RIGHT, tileTop + 35]], 3);
}

function drawCounter(g: Phaser.GameObjects.Graphics) {
  poly(g, COUNTER, [
    [BACK_LEFT, COUNTER_BACK_Y],
    [BACK_RIGHT, COUNTER_BACK_Y],
    [GAME_WIDTH, COUNTER_FRONT_Y],
    [0, COUNTER_FRONT_Y],
  ]);
  rect(g, COUNTER_EDGE, 0, COUNTER_FRONT_Y, GAME_WIDTH, COUNTER_LIP_BOTTOM - COUNTER_FRONT_Y);
}

// The undersides of the upper cabinets, hanging over the top of the frame.
function drawUpperCabinets(g: Phaser.GameObjects.Graphics) {
  const doorBottom = CABINET_BOTTOM - 16;
  rect(g, WOOD, 0, 0, GAME_WIDTH, doorBottom);
  rect(g, WOOD_DARK, 0, doorBottom, GAME_WIDTH, CABINET_BOTTOM - doorBottom);

  const doorWidth = GAME_WIDTH / 6;
  for (let i = 1; i < 6; i++) {
    const x = i * doorWidth;
    line(g, [[x, 0], [x, doorBottom]]);
    // Knobs sit near the bottom of each door, either side of the seam.
    ellipse(g, METAL_DARK, x - 28, doorBottom - 22, 16, 16, 4);
    ellipse(g, METAL_DARK, x + 28, doorBottom - 22, 16, 16, 4);
  }
}
