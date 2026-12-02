// The powders in each sample box. Plain data, no Phaser, so later phases
// (flame colors, the notebook) can add fields here.

// How the powder looks in its well. All of them are white-ish; texture is
// what tells them apart at a glance.
export type Texture = "crystal" | "powder" | "chalky";

export type Sample = {
  name: string;
  fill: number;
  texture: Texture;
};

// In box order: read left to right, top to bottom, 3 rows of 5.
export const SCIOLY_SAMPLES: Sample[] = [
  { name: "Sodium Acetate", fill: 0xf4f4ee, texture: "crystal" },
  { name: "Sodium Chloride", fill: 0xfbfbfb, texture: "crystal" },
  { name: "Sodium Hydrogen Carbonate", fill: 0xf6f5ef, texture: "powder" },
  { name: "Sodium Carbonate", fill: 0xeeede6, texture: "powder" },
  { name: "Lithium Chloride", fill: 0xecece8, texture: "crystal" },
  { name: "Potassium Chloride", fill: 0xf5f5f3, texture: "crystal" },
  { name: "Calcium Nitrate", fill: 0xe9e7de, texture: "crystal" },
  { name: "Calcium Sulfate", fill: 0xe5e3da, texture: "chalky" },
  { name: "Calcium Carbonate", fill: 0xf0eee6, texture: "chalky" },
  { name: "Cornstarch", fill: 0xfcfbf5, texture: "chalky" },
  { name: "Glucose", fill: 0xf4f2e8, texture: "powder" },
  { name: "Sucrose", fill: 0xfdfdf9, texture: "crystal" },
  { name: "Magnesium Sulfate", fill: 0xe7ecee, texture: "crystal" },
  { name: "Boric Acid", fill: 0xefefe9, texture: "powder" },
  { name: "Ammonium Chloride", fill: 0xe4e4e4, texture: "crystal" },
];
