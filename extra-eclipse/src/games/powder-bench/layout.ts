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
