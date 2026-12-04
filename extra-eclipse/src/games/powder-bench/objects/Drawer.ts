import Phaser from "phaser";
import { ellipse, line, poly, rect, roundRect, tube } from "../art/ink";
import {
  SCOOP_CUP,
  DRAWER_CLOSED,
  DRAWER_INSIDE,
  DRAWER_OPEN_FRONT,
  type Box,
} from "../layout";
import type { DrawerModel } from "../model/DrawerModel";
import { METAL, METAL_DARK, WOOD, WOOD_DARK, WOOD_LIGHT } from "../palette";

// The drawer under the counter. Clicking its front opens or closes it.
// Reads DrawerModel and redraws to match; what's inside is handled by the
// scene, since those are ordinary objects resting on the "drawer" spot.
export class Drawer {
  private art: Phaser.GameObjects.Graphics;
  private hitArea: Phaser.Geom.Rectangle;

  constructor(
    scene: Phaser.Scene,
    private model: DrawerModel,
    handlers: {
      // Return false to ignore the click (e.g. something is being carried).
      onClick: () => boolean | void;
      // After it has opened or closed.
      onToggled: () => void;
    },
    depth: number,
  ) {
    this.art = scene.add.graphics().setDepth(depth);

    // Only the drawer's front is clickable, so you can reach into an open
    // drawer without shutting it. The front moves when it opens, so the
    // hit area is kept and resized in draw().
    this.hitArea = new Phaser.Geom.Rectangle();
    this.art
      .setInteractive(this.hitArea, Phaser.Geom.Rectangle.Contains)
      .on("pointerdown", () => {
        if (handlers.onClick() === false) return;
        this.model.toggle();
        this.draw();
        handlers.onToggled();
      });

    this.draw();
  }

  private draw() {
    this.art.clear();
    const front = this.model.open ? DRAWER_OPEN_FRONT : DRAWER_CLOSED;
    this.hitArea.setTo(front.x, front.y, front.width, front.height);

    if (this.model.open) this.drawInside();
    this.drawFront(front);
  }

  // Looking down into the pulled-out drawer: a floor, with the sides
  // spreading toward you like the counter does.
  private drawInside() {
    const { x, y, width, height } = DRAWER_INSIDE;
    poly(this.art, WOOD, [
      [x + 10, y],
      [x + width - 10, y],
      [x + width, y + height],
      [x, y + height],
    ]);
    poly(this.art, WOOD_DARK, [
      [x + 28, y + 12],
      [x + width - 28, y + 12],
      [x + width - 18, y + height],
      [x + 18, y + height],
    ], 4);
    this.drawScoopCup();
  }

  // A metal cup of scoops standing scoop-end up, fanned out a little. The
  // scene puts a click zone over it that hands you a scoop.
  private drawScoopCup() {
    const { cx, rimY, width, height } = SCOOP_CUP;
    const left = cx - width / 2;
    // Handles first, rising out of the cup, then each scoop's bowl on top.
    const scoops: Array<[number, number]> = [[-18, -12], [-6, -4], [6, 4], [18, 12]];
    for (const [base, lean] of scoops) {
      const topX = cx + base + lean;
      const topY = rimY - 58 + Math.abs(lean) * 0.6;
      line(this.art, [[cx + base, rimY + 4], [topX, topY + 14]], 7);
      this.art.lineStyle(3, METAL, 1).lineBetween(cx + base, rimY + 4, topX, topY + 14);
      ellipse(this.art, METAL, topX, topY, 12, 26, 3);
    }
    rect(this.art, METAL_DARK, left, rimY, width, height, 4);
    ellipse(this.art, METAL, cx, rimY, width, 14, 4);
  }

  private drawFront(front: Box) {
    roundRect(this.art, WOOD_LIGHT, front.x, front.y, front.width, front.height, 10);
    const handleY = front.y + 100;
    const cx = front.x + front.width / 2;
    tube(this.art, METAL, [[cx - 80, handleY], [cx + 80, handleY]], 14);
    ellipse(this.art, METAL_DARK, cx - 80, handleY, 18, 18, 4);
    ellipse(this.art, METAL_DARK, cx + 80, handleY, 18, 18, 4);
  }
}
