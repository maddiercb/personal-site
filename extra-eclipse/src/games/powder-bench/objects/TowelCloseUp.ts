import Phaser from "phaser";
import { drawRag, ragOutline } from "../art/rag";

// The towel big, for wiping the scoop on. Sized to fill most of the frame.
const WIDTH = 440;
const LENGTH = 640;
const DETAIL = 3.5;
const HOOK_Y = -LENGTH / 2 - 40;

const SPECK_EDGE = 0x9da3a8;

// The dish towel opened big over the bench, centered on its (x, y). Rubbing
// a scoop on it knocks the scoop's leftover specks off; they land on the
// cloth here (addSpeck) and stay until the close-up closes.
export class TowelCloseUp extends Phaser.GameObjects.Container {
  private readonly outline: Phaser.Geom.Polygon;
  private specks: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);

    const art = scene.add.graphics();
    drawRag(art, 0, HOOK_Y, WIDTH, LENGTH, DETAIL);
    this.specks = scene.add.graphics();
    this.add([art, this.specks]);

    // Phaser 4 has no Geom.Point; a polygon takes a flat [x, y, x, y, …]
    // list instead.
    this.outline = new Phaser.Geom.Polygon(ragOutline(0, HOOK_Y, WIDTH, LENGTH).flat());

    // Clicks on the cloth stay here instead of reaching the backdrop behind,
    // which would close it.
    this.setInteractive(this.outline, Phaser.Geom.Polygon.Contains).on(
      "pointerdown",
      (
        _pointer: Phaser.Input.Pointer,
        _localX: number,
        _localY: number,
        event: Phaser.Types.Input.EventData,
      ) => event.stopPropagation(),
    );

    scene.add.existing(this);
  }

  // Whether (x, y) in the scene is on the cloth.
  onCloth(x: number, y: number) {
    return this.outline.contains(x - this.x, y - this.y);
  }

  // A speck of powder knocked off onto the cloth at (x, y) in the scene, in
  // the powder's color.
  addSpeck(x: number, y: number, color: number) {
    const size = 7;
    const lx = x - this.x - size / 2;
    const ly = y - this.y - size / 2;
    this.specks.fillStyle(color, 1).fillRect(lx, ly, size, size);
    this.specks.lineStyle(2, SPECK_EDGE, 1).strokeRect(lx, ly, size, size);
  }
}
