import { WATER as WATER_COLOR } from "../palette";

// Liquids that can be moved around with the pipette. Plain data; later tests
// (pH indicator, vinegar, iodine) add entries here.

export type Liquid = { name: string; color: number };

export const WATER: Liquid = { name: "Water", color: WATER_COLOR };
