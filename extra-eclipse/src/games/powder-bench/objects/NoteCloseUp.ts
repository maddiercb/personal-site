import Phaser from "phaser";
import { drawStickyNote } from "../art/stickyNote";
import type { NoteContent, WallNote } from "../data/notes";

const SIZE = 600;
const PADDING = 56;
const HANDWRITING = '"Hi Melody", "DynaPuff", system-ui, sans-serif';

// A sticky note opened big over the bench so you can read it, centered on
// its (x, y) and tilted like the note on the wall. Shows a title and lines in
// handwriting; long lines wrap to fit the note.
export class NoteCloseUp extends Phaser.GameObjects.Container {
  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    note: WallNote,
    content: NoteContent,
  ) {
    super(scene, x, y);

    const art = scene.add.graphics();
    drawStickyNote(art, SIZE, note.color, false);
    this.add(art);

    const left = -SIZE / 2 + PADDING;
    const width = SIZE - PADDING * 2;
    const write = (text: string, top: number, size: number) =>
      scene.add.text(left, top, text, {
        fontFamily: HANDWRITING,
        fontSize: `${size}px`,
        color: "#1a1a1a",
        wordWrap: { width },
        lineSpacing: 2,
      });

    const title = write(content.title, -SIZE / 2 + PADDING - 8, 58);
    this.add(title);
    let top = title.y + title.height + 12;
    for (const line of content.lines) {
      const text = write(line, top, 36);
      this.add(text);
      top += text.height + 10;
    }

    // Half the wall note's tilt: still hand-stuck, but easier to read.
    this.setAngle(note.angle / 2);

    // Clicks on the note stay on it instead of reaching the backdrop behind,
    // which would close it.
    this.setInteractive(
      new Phaser.Geom.Rectangle(-SIZE / 2, -SIZE / 2, SIZE, SIZE),
      Phaser.Geom.Rectangle.Contains,
    ).on(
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
}
