import type { NoteContent } from "../data/notes";

// Testing shortcuts: keys that jump straight to a point in the procedure,
// so you don't have to fill the beaker and light the burner by hand every
// time. Plain data, no Phaser: the scene binds the keys, and lists them on
// a sticky note. They only work while that note is up, and only exist in
// local development (npm run dev), not on the deployed site. Add a row here, then handle its key in
// BenchScene.runShortcut().

export type Shortcut = {
  key: string; // a single letter
  label: string;
  detail: string;
};

export const SHORTCUTS: Shortcut[] = [
  {
    key: "F",
    label: "Light the burner",
    detail: "Turns the gas to level 2 and lights the flame.",
  },
  {
    key: "B",
    label: "Beaker of water",
    detail: "Puts a full beaker of water on the counter.",
  },
  {
    key: "W",
    label: "Spot plate",
    detail:
      "Puts the spot plate on the counter. Each press after that fills the next column of wells with water.",
  },
  {
    key: "R",
    label: "Reset",
    detail: "Starts the bench over from scratch. Shortcuts stay on.",
  },
];

// Turns the shortcuts on and off. While they're on, a second sticky note
// appears above the sink; click it to read this list. While they're off
// (the default), the letters above do nothing.
export const PANEL_KEY = "H";

// What the shortcuts sticky note says when you open it.
export function shortcutsNote(): NoteContent {
  return {
    title: "Shortcuts",
    lines: [
      ...SHORTCUTS.map((s) => `${s.key} - ${s.label}`),
      "Hover a powder in the box to see its name",
      `${PANEL_KEY} - put this note away (shortcuts off)`,
    ],
  };
}
