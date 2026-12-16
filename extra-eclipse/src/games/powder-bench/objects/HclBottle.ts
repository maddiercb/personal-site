import Phaser from "phaser";
import { drawShapes, shapeArt, shapeBounds } from "../art/drawShapes";
import bottleJson from "../art/shapes/hclBottle.json";
import { depthScale } from "../layout";
import { HclBottleModel } from "../model/HclBottleModel";

// The bottle's look lives in art/shapes/hclBottle.json, not in this file:
// the glass in the "bottle" layer, and the top in "dropperIn" or
// "dropperOut".
const ART = shapeArt(bottleJson);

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

    const [labelX, labelY] = ART.anchors?.label ?? [0, 0];
    const label = scene.add
      .text(labelX, labelY, "HCl", {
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

    // Everything in every layer, so the bulb on top counts too: clicking
    // that takes the dropper. Padded a little so it's easy to click.
    const area = shapeBounds(Object.values(ART.layers).flat());
    this.setInteractive(
      Phaser.Geom.Rectangle.Inflate(area, 4, 4),
      Phaser.Geom.Rectangle.Contains,
    );
    scene.add.existing(this);
  }

  refresh() {
    const g = this.art.clear();
    drawShapes(g, ART.layers.bottle);
    drawShapes(g, ART.layers[this.model.dropperIn ? "dropperIn" : "dropperOut"]);
  }
}
