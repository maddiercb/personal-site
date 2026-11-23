// Phaser takes colors as 0xRRGGBB numbers, not CSS strings.

export const INK = 0x1a1a1a;
export const INK_WIDTH = 6;

// Graybox fills, one per background band. Real colors arrive with the art.
export const GRAYBOX: Record<string, number> = {
  cabinets: 0x9a9a9a,
  wall: 0xd9d9d9,
  counter: 0xbdbdbd,
  "counter-edge": 0x8a8a8a,
  "under-counter": 0xa6a6a6,
};
