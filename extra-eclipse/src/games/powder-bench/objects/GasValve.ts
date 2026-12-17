import Phaser from "phaser";
import { ellipse, tube } from "../art/ink";
import { burnerTop, GAS_VALVE } from "../layout";
import type { GasValveModel } from "../model/GasValveModel";
import { METAL_DARK, VALVE_HANDLE } from "../palette";

// Where the valve art in fixtures.ts puts things.
const PIVOT_X = GAS_VALVE.x;
const PIVOT_Y = GAS_VALVE.y;
const HANDLE_LENGTH = 71;

// Handle angle per level, in degrees clockwise from pointing right (so
// negative is up). Off is across the pipe (closed). Each notch swings it a
// further 30° up, to pointing straight up, in line with the pipe, the way
// real quarter-turn gas valves read as open.
const HANDLE_ANGLE = [0, -30, -60, -90];

// Gas coming out of the unlit burner: wavy lines rising from the top of the
// barrel, like a cartoon smell. Gas is invisible, so this is the cartoon of
// it. More lines, taller and faster, at higher levels. Index = level.
const WISP_COUNT = [0, 1, 2, 3];
const WISP_HEIGHT = [0, 60, 85, 115];
const WISP_SPEED = [0, 30, 45, 70]; // pixels per second the waves rise
const WISP_GAP = 18;
const WISP_COLOR = 0x8d9298;

// The valve handle (click to turn it one notch) and the gas rising from the
// burner. Reads GasValveModel and redraws to match.
export class GasValve {
  private handle: Phaser.GameObjects.Graphics;
  private wisps: Phaser.GameObjects.Graphics;
  private wavePhase = 0;
  private reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  constructor(
    scene: Phaser.Scene,
    private model: GasValveModel,
    handlers: {
      // Return false to ignore the click (e.g. something is being carried).
      onClick: () => boolean | void;
      // After the valve has moved a notch.
      onTurned: () => void;
    },
    depth: number,
  ) {
    this.handle = scene.add.graphics().setDepth(depth);
    this.wisps = scene.add.graphics().setDepth(depth);

    // Covers the wall plate and every position the handle swings through.
    this.handle
      .setInteractive(
        new Phaser.Geom.Rectangle(PIVOT_X - 46, PIVOT_Y - 92, 130, 136),
        Phaser.Geom.Rectangle.Contains,
      )
      .on(
        "pointerdown",
        (
          _pointer: Phaser.Input.Pointer,
          _localX: number,
          _localY: number,
          event: Phaser.Types.Input.EventData,
        ) => {
          if (handlers.onClick() === false) return;
          this.model.click();
          this.drawHandle();
          handlers.onTurned();
          // The click turned the valve, so it shouldn't also reach the scene
          // and set down whatever's in hand.
          event.stopPropagation();
        },
      );

    this.drawHandle();
  }

  // Redraw the handle to match the model. Call after changing the model
  // from outside, e.g. a testing shortcut.
  drawHandle() {
    const angle = Phaser.Math.DegToRad(HANDLE_ANGLE[this.model.level]);
    const tipX = PIVOT_X + Math.cos(angle) * HANDLE_LENGTH;
    const tipY = PIVOT_Y + Math.sin(angle) * HANDLE_LENGTH;

    this.handle.clear();
    tube(this.handle, VALVE_HANDLE, [[PIVOT_X, PIVOT_Y], [tipX, tipY]], 16);
    ellipse(this.handle, METAL_DARK, PIVOT_X, PIVOT_Y, 26, 26, 4);
  }

  // Call every frame with the milliseconds since the last one.
  // `burning`: once the burner is lit, the gas burns instead of escaping,
  // so no wisps.
  update(delta: number, burning: boolean) {
    this.wisps.clear();
    const level = this.model.level;
    if (level === 0 || burning) return;

    // With reduced motion the wisps still show gas is on, they just don't
    // drift.
    if (!this.reducedMotion) this.wavePhase += (WISP_SPEED[level] * delta) / 1000;

    const top = burnerTop();
    const count = WISP_COUNT[level];
    const height = WISP_HEIGHT[level];

    for (let i = 0; i < count; i++) {
      const x0 = top.x + (i - (count - 1) / 2) * WISP_GAP;
      // Short segments up the line, each fading a bit more, so the wisp
      // thins out as it rises instead of ending in a hard stop.
      for (let rise = 6; rise < height; rise += 5) {
        const y1 = top.y - rise;
        const y2 = y1 - 5;
        const sway = (y: number) =>
          x0 + Math.sin((y + this.wavePhase + i * 17) / 9) * 5;
        this.wisps
          .lineStyle(3, WISP_COLOR, 1 - rise / height)
          .lineBetween(sway(y1), y1, sway(y2), y2);
      }
    }
  }
}
