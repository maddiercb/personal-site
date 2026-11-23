// Every position in the game is in this fixed 1920×1080 space. Phaser scales
// the whole canvas to fit the page, so nothing else needs to know the real
// screen size. Numbers come from the zone table in SPEC.md.

export const GAME_WIDTH = 1920;
export const GAME_HEIGHT = 1080;

export type Band = { name: string; y: number; height: number };

// Horizontal background strips, top to bottom. The final art replaces all of
// these with one illustrated background image.
export const BANDS: Band[] = [
  { name: "cabinets", y: 0, height: 110 },
  { name: "wall", y: 110, height: 290 },
  { name: "counter", y: 400, height: 320 },
  { name: "counter-edge", y: 720, height: 30 },
  { name: "under-counter", y: 750, height: 330 },
];

// A place an object can be set down. (x, y) is where the object's base
// touches the surface, so objects line up on a shelf or counter whatever
// their height.
export type Spot = { name: string; x: number; y: number };

export const SPOTS: Spot[] = [
  { name: "upper-shelf", x: 200, y: 900 },
  { name: "free-counter", x: 375, y: 690 },
  { name: "work-spot", x: 1010, y: 540 },
  { name: "beaker-spot", x: 1000, y: 700 },
  { name: "sink", x: 1720, y: 600 },
];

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
