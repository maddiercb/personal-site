import { WATER as WATER_COLOR } from "../palette";

// Liquids that can be moved around with the pipette. Plain data; later tests
// (pH indicator, vinegar, iodine) add entries here.

export type Liquid = { name: string; color: number; ph: number };

export const WATER: Liquid = { name: "Water", color: WATER_COLOR, ph: 7 };

// Dilute hydrochloric acid, from the dropper bottle. Really it's colorless;
// the faint yellow is there so an acid well can be told from a water one.
export const HCL: Liquid = { name: "Hydrochloric Acid", color: 0xe6ec9c, ph: 1 };
