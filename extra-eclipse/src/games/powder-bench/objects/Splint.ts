import Phaser from "phaser";
import { rect } from "../art/ink";
import { STICK, WOOD } from "../palette";

export const SPLINT_LENGTH = 190;
export const SPLINT_THICKNESS = 12;

// One wooden splint, lying flat. Like every object, (0, 0) is the middle of
// its base, here the middle of its bottom edge.
export class Splint extends Phaser.GameObjects.Container {
  // How far below the pointer the base sits while carried. A splint is
  // thin, so it's held right at the pointer.
  readonly holdOffset = SPLINT_THICKNESS / 2;

  // The spot it's resting on, or null while carried.
  restingOn: string | null = null;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);

    const art = scene.add.graphics();
    rect(art, STICK, -SPLINT_LENGTH / 2, -SPLINT_THICKNESS, SPLINT_LENGTH, SPLINT_THICKNESS, 4);
    // One line of wood grain, so it reads as wood and not as a bar.
    art
      .lineStyle(2, WOOD, 1)
      .lineBetween(-SPLINT_LENGTH / 2 + 20, -SPLINT_THICKNESS / 2, SPLINT_LENGTH / 2 - 40, -SPLINT_THICKNESS / 2 - 1);
    this.add(art);

    // Taller than the drawing: a 12px-high target is hard to hit.
    this.setInteractive(
      new Phaser.Geom.Rectangle(-SPLINT_LENGTH / 2, -SPLINT_THICKNESS - 10, SPLINT_LENGTH, SPLINT_THICKNESS + 20),
      Phaser.Geom.Rectangle.Contains,
    );

    scene.add.existing(this);
  }
}
