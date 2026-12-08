import Phaser from "phaser";
import { drawCoating } from "../art/coating";
import { mix, rect } from "../art/ink";
import { SplintModel } from "../model/SplintModel";
import { INK, STICK, WATER, WOOD } from "../palette";
import { type Grip, HELD_ANGLE, localToScene, placePointAt } from "./held";

export const SPLINT_LENGTH = 190;
export const SPLINT_THICKNESS = 12;

// Wet, but after stirring a well: water gone murky, with residue in it.
const DIRTY_WATER = 0x8da3a6;
const RESIDUE = 0xe9e6dc;

// The end that gets dipped: the left end, this many pixels long.
const TIP_LENGTH = 46;

// Where it's held, from the tip end: just past the dipped part, like a
// pencil held near its point.
const GRIP = 70;

// One wooden splint, lying flat. Like every object, (0, 0) is the middle of
// its base, here the middle of its bottom edge.
export class Splint extends Phaser.GameObjects.Container {
  // The spot it's resting on, or null while carried.
  restingOn: string | null = null;

  // Every splint has its own state, so each one keeps its own model.
  readonly model = new SplintModel();

  private art: Phaser.GameObjects.Graphics;
  // The powder crust gets its own layer so it can fade as it washes off.
  private coatingArt: Phaser.GameObjects.Graphics;

  // How far a stir has washed this splint, 0 to 1, while it's happening.
  // Only for drawing: the model changes once, when the stir finishes.
  private washProgress = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);

    this.art = scene.add.graphics();
    this.coatingArt = scene.add.graphics();
    this.add([this.art, this.coatingArt]);
    this.refresh();

    // Taller than the drawing: a 12px-high target is hard to hit.
    this.setInteractive(
      new Phaser.Geom.Rectangle(-SPLINT_LENGTH / 2, -SPLINT_THICKNESS - 10, SPLINT_LENGTH, SPLINT_THICKNESS + 20),
      Phaser.Geom.Rectangle.Contains,
    );

    scene.add.existing(this);
  }

  // Redraw to match the model. Call after changing it.
  refresh() {
    const left = -SPLINT_LENGTH / 2;
    const top = -SPLINT_THICKNESS;
    const dirtiness = this.model.dirty ? 1 : this.washProgress;

    this.art.clear();
    rect(this.art, STICK, left, top, SPLINT_LENGTH, SPLINT_THICKNESS, 4);
    // One line of wood grain, so it reads as wood and not as a bar.
    this.art
      .lineStyle(2, WOOD, 1)
      .lineBetween(left + 20, top / 2, SPLINT_LENGTH / 2 - 40, top / 2 - 1);

    if (this.model.wet) {
      // The dipped end soaks up water: tint it, then mark where the wet part
      // stops with a short ink line, like a water line on the wood. Once it
      // has stirred a well it's murky instead of clean blue.
      this.art
        .fillStyle(mix(WATER, DIRTY_WATER, dirtiness), 1)
        .fillRect(left, top, TIP_LENGTH, SPLINT_THICKNESS)
        .lineStyle(4, INK, 1)
        .strokeRect(left, top, SPLINT_LENGTH, SPLINT_THICKNESS)
        .lineStyle(3, INK, 1)
        .lineBetween(left + TIP_LENGTH, top, left + TIP_LENGTH, 0);
    }

    if (dirtiness > 0) {
      // A few leftover grains stuck in the wet wood.
      this.art.fillStyle(RESIDUE, dirtiness);
      for (const [dx, dy] of [[8, 4], [19, 8], [30, 3], [38, 9], [13, 10]]) {
        this.art.fillRect(left + dx, top + dy - 1, 3, 3);
      }
    }

    this.coatingArt.clear().setAlpha(1 - this.washProgress);
    drawCoating(this.coatingArt, this.model.coating, left, top, TIP_LENGTH, SPLINT_THICKNESS);
  }

  // Show a stir partway done: the tip going murky and the powder fading off.
  setWashProgress(t: number) {
    this.washProgress = t;
    this.refresh();
  }

  // Carried: tilted, held at its grip, with the grip at (x, y).
  holdAt(x: number, y: number) {
    this.setAngle(HELD_ANGLE);
    placePointAt(this, -SPLINT_LENGTH / 2 + GRIP, -SPLINT_THICKNESS / 2, x, y);
  }

  // Where the hand holds it: at its grip, along the stick.
  grip(): Grip {
    return { ...localToScene(this, -SPLINT_LENGTH / 2 + GRIP, -SPLINT_THICKNESS / 2), angle: this.rotation };
  }

  // Move the splint so the very end of its tip lands on (x, y), keeping its
  // current tilt and scale. Used to stand it upright in a well.
  placeTipAt(x: number, y: number) {
    placePointAt(this, -SPLINT_LENGTH / 2, -SPLINT_THICKNESS / 2, x, y);
  }

  // The very end of the tip in the scene: what touches a well in a
  // close-up.
  endPosition() {
    return localToScene(this, -SPLINT_LENGTH / 2, -SPLINT_THICKNESS / 2);
  }

  // The middle of the dipped tip in the scene, after position, scale and
  // tilt: the part that has to touch the flame.
  tipPosition() {
    return localToScene(this, -SPLINT_LENGTH / 2 + TIP_LENGTH / 2, -SPLINT_THICKNESS / 2);
  }
}
