// Testing shortcuts: keys that jump straight to a point in the procedure,
// so you don't have to fill the beaker and light the burner by hand every
// time. Plain data, no Phaser: the scene binds the keys, and the game page
// lists them in its shortcut panel. They only work while that panel is
// open. Add a row here, then handle its key in BenchScene.runShortcut().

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
];

// Turns the shortcuts on and off, and with them the panel that lists them.
// While they're off (the default), the letters above do nothing.
export const PANEL_KEY = "H";

// The game owns whether shortcuts are on, and announces each change on
// `window` with this event (detail: true when on), so the page can show or
// hide its panel to match.
export const SHORTCUTS_TOGGLED = "powder-bench:shortcuts-toggled";
