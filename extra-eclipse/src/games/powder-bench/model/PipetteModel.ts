import type { Liquid } from "../data/liquids";

// One pipette's game state: what it has drawn up, if anything. No Phaser.
//
// For now it holds plenty: each drop into a well leaves it just as full, so
// one fill can wet several wells.
export class PipetteModel {
  contents: Liquid | null = null;
}
