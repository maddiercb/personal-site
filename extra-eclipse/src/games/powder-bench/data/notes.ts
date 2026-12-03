import { SALMON } from "../palette";

// Sticky notes on the wall above the sink. Plain data, no Phaser.
//
// A note can carry content. Clicking a note that has content opens it big,
// so you can read it. Notes without content are just decoration. Some notes
// only appear at certain times (the shortcuts note only while shortcuts are
// on), so each note's visibility is up to the scene.

export type NoteContent = {
  title: string;
  lines: string[];
};

export type WallNote = {
  id: string;
  // Center of the note, in the 1920×1080 game space.
  x: number;
  y: number;
  // Tilt in degrees, clockwise. A few degrees either way reads as stuck on
  // by hand.
  angle: number;
  color: number;
};

export const WALL_NOTES: WallNote[] = [
  // The original note above the sink. No content yet.
  { id: "reminder", x: 1632, y: 227, angle: -6, color: SALMON },
  // Testing shortcuts (debug/shortcuts.ts). Only on the wall while they're
  // switched on; its content lists them.
  { id: "shortcuts", x: 1716, y: 242, angle: 5, color: SALMON },
];

export const NOTE_SIZE = 74;
