// Every position in the game is in this fixed 1920×1080 space. Phaser scales
// the whole canvas to fit the page, so nothing else needs to know the real
// screen size. Numbers come from the zone table in SPEC.md.

export const GAME_WIDTH = 1920;
export const GAME_HEIGHT = 1080;

// The room, top to bottom. The camera looks down at the counter, so the
// counter top is a trapezoid: its back edge (against the wall) is inset from
// the sides, and its front edge runs the full width of the frame.
export const CABINET_BOTTOM = 110;
export const COUNTER_BACK_Y = 400;
export const COUNTER_FRONT_Y = 720;
export const COUNTER_LIP_BOTTOM = 750;
export const BACK_LEFT = 140;
export const BACK_RIGHT = GAME_WIDTH - BACK_LEFT;

// Objects draw at 100% at the counter's front edge and shrink to this at the
// back edge (SPEC.md → Frame & camera).
export const BACK_SCALE = 0.85;

export function depthScale(baseY: number) {
  const t =
    (baseY - COUNTER_BACK_Y) / (COUNTER_FRONT_Y - COUNTER_BACK_Y);
  const clamped = Math.min(1, Math.max(0, t));
  return BACK_SCALE + (1 - BACK_SCALE) * clamped;
}

// The two powder boxes, mystery and Scioly, sitting in their holder on the lower shelf. Shared by
// the art (fixtures.ts) and the click areas (BenchScene), so they can't drift
// apart.
export type Box = { x: number; y: number; width: number; height: number };
export const MYSTERY_BOX: Box = { x: 82, y: 958, width: 212, height: 102 };
export const SCIOLY_BOX: Box = { x: 326, y: 958, width: 212, height: 102 };

// The box of wooden splints on the counter, and the open bay under the
// counter that holds the trash can.
export const SPLINT_BOX: Box = { x: 360, y: 392, width: 238, height: 126 };
// The box of pH test strips, on the counter just right of the splints.
export const PH_BOX: Box = { x: 622, y: 420, width: 150, height: 98 };
// The pH color chart pinned to the wall above the strip box.
export const PH_POSTER: Box = { x: 582, y: 160, width: 230, height: 140 };
// Where the bottle of hydrochloric acid stands: on the counter, just right
// of the pH strips. The middle of its base.
export const HCL_BOTTLE = { x: 836, y: 512 };
export const TRASH_BAY: Box = { x: 660, y: 770, width: 500, height: 300 };

// The tub for dirty dishes, beside the trash can in the same bay. Used
// scoops go here, not in the trash.
export const DISH_BIN: Box = { x: 952, y: 900, width: 200, height: 175 };

export function inside(box: Box, x: number, y: number) {
  return (
    x >= box.x && x <= box.x + box.width && y >= box.y && y <= box.y + box.height
  );
}

// The Bunsen burner: where its base sits, and the height of its barrel
// before depth scaling. Shared by the art and the gas wisps above it.
// On the counter just right of the HCl bottle, a little further from it
// than the bottle is from the pH strips.
export const BURNER = { x: 1000, baseY: 545, barrelHeight: 236 };

// The gas valve on the wall: the pivot its handle turns on. Its wall plate
// is centered there, and a stub runs down from the plate to the counter's
// back edge, where the hose starts. Placed from the burner, so the valve,
// hose and burner move as one unit and the hose keeps its length.
export const GAS_VALVE = { x: BURNER.x + 201, y: 280 };

// Where the hose joins the burner: the end of the short inlet tube on the
// right of the barrel.
export const BURNER_INLET = { x: BURNER.x + 38, y: BURNER.baseY - 34 };

// The gas hose: from the wall valve's stub, curving across the counter to the
// burner's inlet. [start, control point, end] of a quadratic curve, shared by
// the hose art and the gas-flow animation.
export const HOSE_PATH: [[number, number], [number, number], [number, number]] = [
  [GAS_VALVE.x, COUNTER_BACK_Y - 2],
  [GAS_VALVE.x - 31, BURNER_INLET.y + 4],
  [BURNER_INLET.x, BURNER_INLET.y],
];

export function burnerTop() {
  return {
    x: BURNER.x,
    y: BURNER.baseY - BURNER.barrelHeight * depthScale(BURNER.baseY),
  };
}

// The dish towel hanging on the wall behind the sink, left of the sticky
// notes: where its hook is.
export const RAG = { x: 1540, hookY: 186 };
export const RAG_WIDTH = 112;
export const RAG_LENGTH = 156;

// The drawer under the counter, closed and pulled open. Open, it slides
// toward you: its front drops lower on screen and its inside shows above.
export const DRAWER_CLOSED: Box = { x: 1220, y: 770, width: 680, height: 210 };
export const DRAWER_OPEN_FRONT: Box = { x: 1200, y: 890, width: 720, height: 190 };
export const DRAWER_INSIDE: Box = { x: 1210, y: 770, width: 700, height: 120 };

// The box of steel scoops at the back right of the drawer, behind the
// pipette.
export const SCOOP_BOX: Box = { x: 1704, y: 774, width: 196, height: 72 };

// A place an object can be set down. (x, y) is where the object's base
// touches the surface, so objects line up on a shelf or counter whatever
// their height.
export type Spot = { name: string; x: number; y: number };

export const SPOTS: Spot[] = [
  { name: "upper-shelf", x: 200, y: 900 },
  // Inside the drawer, left to right. Only usable while it's open (see
  // isDrawerSpot and BenchScene).
  { name: "drawer-left", x: 1320, y: 832 },
  { name: "drawer-middle", x: 1530, y: 870 },
  // In front of the box of scoops.
  { name: "drawer-right", x: 1810, y: 884 },
  { name: "free-counter", x: 375, y: 690 },
  // Right of the burner, in front of the hose, and the beaker spot in
  // front of the burner's right side (both moved 2026-12-06, when the
  // burner moved next to the HCl and took the work spot's old place).
  { name: "work-spot", x: 1300, y: 640 },
  { name: "beaker-spot", x: 1100, y: 700 },
  // Right under the spout, so a beaker set in the sink catches the stream.
  { name: "sink", x: 1715, y: 560 },
];

// Spots on the counter top itself (not the shelf, sink, or drawer).
export function isCounterSpot(name: string | null) {
  return (
    name === "free-counter" || name === "work-spot" || name === "beaker-spot"
  );
}

export function isDrawerSpot(name: string | null) {
  return name?.startsWith("drawer-") ?? false;
}

export function nearestSpot(x: number, y: number, spots: Spot[] = SPOTS) {
  let best = spots[0];
  let bestDistance = Infinity;
  for (const spot of spots) {
    const distance = Math.hypot(spot.x - x, spot.y - y);
    if (distance < bestDistance) {
      best = spot;
      bestDistance = distance;
    }
  }
  return best;
}
