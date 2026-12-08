import Phaser from "phaser";
import { BOWL_X, drawScoop, SCOOP_BOWL_HEIGHT, SCOOP_LENGTH } from "../art/scoop";
import { ScoopModel } from "../model/ScoopModel";
import { type Grip, HELD_ANGLE, localToScene, placePointAt } from "./held";

const LEFT = -SCOOP_LENGTH / 2;
// Where it's held, from the bowl end: on the handle, just past the bowl.
const GRIP = 75;

// A small steel lab scoop, lying flat (art/scoop.ts). (0, 0) is the middle
// of its base, like every object.
export class Scoop extends Phaser.GameObjects.Container {
  restingOn: string | null = null;
  readonly model = new ScoopModel();

  private art: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);

    this.art = scene.add.graphics();
    this.add(this.art);
    this.refresh();

    // Taller than the drawing, so the thin handle isn't fiddly to click.
    this.setInteractive(
      new Phaser.Geom.Rectangle(LEFT, -SCOOP_BOWL_HEIGHT - 8, SCOOP_LENGTH, SCOOP_BOWL_HEIGHT + 16),
      Phaser.Geom.Rectangle.Contains,
    );

    scene.add.existing(this);
  }

  // Redraw to match the model.
  refresh() {
    this.art.clear();
    drawScoop(this.art, 0, 0, this.model.contents, this.model.residue, this.model.traces);
  }

  // Carried: tilted, held at its grip, with the grip at (x, y).
  holdAt(x: number, y: number) {
    this.setAngle(HELD_ANGLE);
    placePointAt(this, LEFT + GRIP, -SCOOP_BOWL_HEIGHT / 2, x, y);
  }

  // Where the hand holds it: at its grip, along the stick.
  grip(): Grip {
    return { ...localToScene(this, LEFT + GRIP, -SCOOP_BOWL_HEIGHT / 2), angle: this.rotation };
  }

  // The middle of the bowl in the scene, after position, scale and tilt:
  // where powder goes in and tips out, and what touches a well in a
  // close-up.
  bowlPosition() {
    return localToScene(this, LEFT + BOWL_X, -SCOOP_BOWL_HEIGHT / 2);
  }
}
