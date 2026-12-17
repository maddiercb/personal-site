import { WATER as WATER_COLOR } from "../palette";

// Liquids that can be moved around with the pipette. Plain data; later tests
// (pH indicator, vinegar, iodine) add entries here.

export type Liquid = { name: string; color: number; ph: number };

export const WATER: Liquid = { name: "Water", color: WATER_COLOR, ph: 7 };

// Dilute hydrochloric acid, from the dropper bottle. Lab HCl is colorless,
// or yellowish from traces of iron; it's a clear yellow here so it shows up
// in the dropper's glass and tells an acid well from a water one.
export const HCL: Liquid = { name: "Hydrochloric Acid", color: 0xf5cf3a, ph: 1 };
