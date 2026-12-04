// The pH scale as a universal-indicator test strip shows it. Plain data, no
// Phaser.

// The pad's color before it touches anything: pale, so it can't be mistaken
// for a reading.
export const DRY_PAD = 0xf6c99b;

// The pad's color at each whole pH, 0 (strong acid) to 14 (strong base):
// red through orange and yellow, green at neutral, then blue to purple.
const PH_COLORS = [
  0xc8102e, // 0
  0xe2262b, // 1
  0xec4d2a, // 2
  0xf37b2a, // 3
  0xf8a72c, // 4
  0xf6cf2e, // 5
  0xc9d93a, // 6
  0x6fbf45, // 7
  0x2ea36a, // 8
  0x2d8f9e, // 9
  0x3c6fb8, // 10
  0x4d55a8, // 11
  0x5b3f97, // 12
  0x5e2f86, // 13
  0x4f2370, // 14
];

export function phColor(ph: number) {
  const i = Math.round(Math.min(14, Math.max(0, ph)));
  return PH_COLORS[i];
}
