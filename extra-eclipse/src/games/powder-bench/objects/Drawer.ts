import Phaser from "phaser";
import { ellipse, poly, rect, roundRect, tube } from "../art/ink";
import { drawScoop } from "../art/scoop";
import {
  SCOOP_BOX,
  DRAWER_CLOSED,
  DRAWER_INSIDE,
  DRAWER_OPEN_FRONT,
  type Box,
} from "../layout";
import type { DrawerModel } from "../model/DrawerModel";
import { METAL, METAL_DARK, WOOD, WOOD_DARK, WOOD_LIGHT } from "../palette";

const SCOOP_BOX_COLOR = 0x7bb1a0;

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
    this.drawScoopBox();
  }

  // An open box of scoops lying flat, at the back of the drawer: its
  // inside, the scoops in a loose pile, then its front. The scene puts a
  // click zone over it that hands you a scoop.
  private drawScoopBox() {
    const { x, y, width, height } = SCOOP_BOX;
    const rimY = y + 44;
    const right = x + width;
    poly(this.art, METAL_DARK, [
      [x + 10, y + 4],
      [right - 10, y + 4],
      [right, rimY],
      [x, rimY],
    ], 4);
    // [x offset of the middle, y of the base], back to front.
    const scoops: Array<[number, number]> = [[4, 26], [-4, 36], [6, 46]];
    for (const [dx, baseY] of scoops) drawScoop(this.art, x + width / 2 + dx, y + baseY);
    rect(this.art, SCOOP_BOX_COLOR, x, rimY, width, height - (rimY - y), 4);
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
