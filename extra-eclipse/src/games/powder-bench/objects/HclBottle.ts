import Phaser from "phaser";
import { ellipse, poly, rect, roundRect } from "../art/ink";
import { depthScale } from "../layout";
import { HclBottleModel } from "../model/HclBottleModel";

const AMBER = 0xc27a35;
const CAP = 0x3b3b3b;
const RUBBER = 0xd8574a;
const LABEL = 0xfbfaf6;
const MOUTH = 0x5a3412;

const WIDTH = 66;
const BODY = 78;
const SHOULDER = 18;
const NECK = 12;
const NECK_WIDTH = 26;
const NECK_TOP = -(BODY + SHOULDER + NECK);

// A brown glass dropper bottle of dilute hydrochloric acid, standing on the
// counter. While its dropper is in, the dropper's black cap and red bulb
// sit on top; while it's out, the neck is open. (0, 0) is the middle of its
// base, like every object.
export class HclBottle extends Phaser.GameObjects.Container {
  readonly model = new HclBottleModel();

  private art: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    this.art = scene.add.graphics();
    this.add(this.art);

    const label = scene.add
      .text(0, -BODY / 2, "HCl", {
        fontFamily: "DynaPuff, system-ui, sans-serif",
        fontSize: "20px",
        fontStyle: "600",
        color: "#1a1a1a",
      })
      .setOrigin(0.5);
    this.add(label);

    // Sits at the back of the counter, so a little smaller, like everything
    // there.
    this.setScale(depthScale(y)).setDepth(y);
    this.refresh();

    // Includes the bulb on top, so clicking that takes the dropper too.
    this.setInteractive(
      new Phaser.Geom.Rectangle(-WIDTH / 2 - 4, NECK_TOP - 46, WIDTH + 8, -NECK_TOP + 50),
      Phaser.Geom.Rectangle.Contains,
    );
    scene.add.existing(this);
  }

  refresh() {
    const g = this.art.clear();
    const half = WIDTH / 2;
    const neck = NECK_WIDTH / 2;
    poly(g, AMBER, [
      [-half + 6, -BODY],
      [-neck, -BODY - SHOULDER],
      [neck, -BODY - SHOULDER],
      [half - 6, -BODY],
    ], 5);
    rect(g, AMBER, -neck, NECK_TOP, NECK_WIDTH, NECK, 5);
    roundRect(g, AMBER, -half, -BODY, WIDTH, BODY, 10, 5);
    rect(g, LABEL, -half + 8, -BODY + 20, WIDTH - 16, 36, 4);

    if (this.model.dropperIn) {
      // The dropper's screw cap on the neck, and its bulb above.
      ellipse(g, RUBBER, 0, NECK_TOP - 26, 24, 32, 4);
      roundRect(g, CAP, -neck - 3, NECK_TOP - 14, NECK_WIDTH + 6, 18, 4, 5);
    } else {
      // An open neck: you can see down into it.
      ellipse(g, MOUTH, 0, NECK_TOP, NECK_WIDTH, 9, 4);
    }
  }
}
