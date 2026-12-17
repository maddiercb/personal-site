import Phaser from "phaser";
import { drawStickyNote } from "../art/stickyNote";
import { NOTE_SIZE, type WallNote } from "../data/notes";

// One sticky note on the wall. If it's given an onOpen handler it's
// clickable, and the scene opens it big (NoteCloseUp). Positioned at its
// center, and tilted.
export class StickyNote extends Phaser.GameObjects.Container {
  constructor(
    scene: Phaser.Scene,
    readonly note: WallNote,
    depth: number,
    onOpen?: () => void,
  ) {
    super(scene, note.x, note.y);

    const art = scene.add.graphics();
    drawStickyNote(art, NOTE_SIZE, note.color);
    this.add(art);
    this.setAngle(note.angle).setDepth(depth);

    if (onOpen) {
      this.setInteractive(
        new Phaser.Geom.Rectangle(-NOTE_SIZE / 2, -NOTE_SIZE / 2, NOTE_SIZE, NOTE_SIZE),
        Phaser.Geom.Rectangle.Contains,
      ).on(
        "pointerdown",
        (
          _pointer: Phaser.Input.Pointer,
          _localX: number,
          _localY: number,
          event: Phaser.Types.Input.EventData,
        ) => {
          onOpen();
          // Reading a note shouldn't also set down what's in hand.
          event.stopPropagation();
        },
      );
    }

    scene.add.existing(this);
  }

  // Put the note on the wall or take it down. A hidden note can't be clicked.
  setShown(shown: boolean) {
    this.setVisible(shown);
    if (this.input) this.input.enabled = shown;
    return this;
  }
}
