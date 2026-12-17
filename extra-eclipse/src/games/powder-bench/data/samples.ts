// The powders in each sample box. Plain data, no Phaser, so later phases
// (flame colors, the notebook) can add fields here.

// How the powder looks in its well. All of them are white-ish; texture is
// what tells them apart at a glance.
export type Texture = "crystal" | "powder" | "chalky";

export type Sample = {
  name: string;
  fill: number;
  texture: Texture;
  // The color it turns the flame, or null if it doesn't change the flame.
  flame: number | null;
  // Whether a pinch dissolves when stirred into a well of water. If not, it
  // stays as visible bits that cloud the water.
  soluble: boolean;
  // Roughly what a pH strip reads for a pinch stirred into a few drops of
  // water. Approximate, rounded to whole numbers like a strip's color chart.
  ph: number;
  // How it fizzes when it meets hydrochloric acid, if it does: only the
  // carbonates, which give off carbon dioxide. `strength` (0 to 1) is how
  // hard it bubbles, `seconds` how long it keeps going.
  fizz?: FizzProfile;
};

export type FizzProfile = { strength: number; seconds: number };

// Flame colors, by the metal in the powder (SPEC.md → Chemistry).
const YELLOW = 0xffd23f; // sodium
const CRIMSON = 0xd7193f; // lithium
const LILAC = 0xc39bff; // potassium
const ORANGE_RED = 0xff5a2a; // calcium
const GREEN = 0x4fd36b; // boron

// The flame colors you can note down in the notebook, in words, and "no
// color" for a powder that leaves the flame as it was.
export const FLAME_COLORS: { name: string; color: number | null }[] = [
  { name: "no color", color: null },
  { name: "yellow", color: YELLOW },
  { name: "crimson", color: CRIMSON },
  { name: "lilac", color: LILAC },
  { name: "orange-red", color: ORANGE_RED },
  { name: "green", color: GREEN },
];

// In box order: read left to right, top to bottom, 3 rows of 5.
export const SCIOLY_SAMPLES: Sample[] = [
  { name: "Sodium Acetate", fill: 0xf4f4ee, texture: "crystal", flame: YELLOW, soluble: true, ph: 8 },
  { name: "Sodium Chloride", fill: 0xfbfbfb, texture: "crystal", flame: YELLOW, soluble: true, ph: 7 },
  { name: "Sodium Hydrogen Carbonate", fill: 0xf6f5ef, texture: "powder", flame: YELLOW, soluble: true, ph: 8, fizz: { strength: 1, seconds: 2.5 } },
  { name: "Sodium Carbonate", fill: 0xeeede6, texture: "powder", flame: YELLOW, soluble: true, ph: 11, fizz: { strength: 0.85, seconds: 3.5 } },
  { name: "Lithium Chloride", fill: 0xecece8, texture: "crystal", flame: CRIMSON, soluble: true, ph: 7 },
  { name: "Potassium Chloride", fill: 0xf5f5f3, texture: "crystal", flame: LILAC, soluble: true, ph: 7 },
  { name: "Calcium Nitrate", fill: 0xe9e7de, texture: "crystal", flame: ORANGE_RED, soluble: true, ph: 6 },
  { name: "Calcium Sulfate", fill: 0xe5e3da, texture: "chalky", flame: ORANGE_RED, soluble: false, ph: 7 },
  { name: "Calcium Carbonate", fill: 0xf0eee6, texture: "chalky", flame: ORANGE_RED, soluble: false, ph: 9, fizz: { strength: 0.55, seconds: 6 } },
  { name: "Cornstarch", fill: 0xfcfbf5, texture: "chalky", flame: null, soluble: false, ph: 6 },
  { name: "Glucose", fill: 0xf4f2e8, texture: "powder", flame: null, soluble: true, ph: 7 },
  { name: "Sucrose", fill: 0xfdfdf9, texture: "crystal", flame: null, soluble: true, ph: 7 },
  { name: "Magnesium Sulfate", fill: 0xe7ecee, texture: "crystal", flame: null, soluble: true, ph: 7 },
  { name: "Boric Acid", fill: 0xefefe9, texture: "powder", flame: GREEN, soluble: true, ph: 5 },
  { name: "Ammonium Chloride", fill: 0xe4e4e4, texture: "crystal", flame: null, soluble: true, ph: 5 },
];

// The mystery box: unknowns, labeled A to H, for you to identify. Each is
// one of the Scioly powders (the same object, so it behaves exactly the
// same in every test); nothing on the box says which. Picked by hand for
// now: a spread that takes more than one test to tell apart, with a few
// look-alikes (three sodium salts, two calcium ones).
function scioly(name: string) {
  const sample = SCIOLY_SAMPLES.find((s) => s.name === name);
  if (!sample) throw new Error(`No Scioly powder called ${name}`);
  return sample;
}

export const MYSTERY_SAMPLES: Sample[] = [
  scioly("Sodium Carbonate"),
  scioly("Calcium Sulfate"),
  scioly("Lithium Chloride"),
  scioly("Sucrose"),
  scioly("Calcium Carbonate"),
  scioly("Boric Acid"),
  scioly("Sodium Chloride"),
  scioly("Sodium Hydrogen Carbonate"),
];

// What each mystery well is labeled, in box order.
export const MYSTERY_LABELS = MYSTERY_SAMPLES.map((_, i) => String.fromCharCode(65 + i));
