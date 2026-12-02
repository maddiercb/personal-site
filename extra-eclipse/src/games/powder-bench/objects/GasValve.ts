import Phaser from "phaser";
import { ellipse, tube } from "../art/ink";
import { HOSE_PATH } from "../layout";
import type { GasValveModel } from "../model/GasValveModel";
import { HIGHLIGHT, INK, METAL_DARK, VALVE_HANDLE } from "../palette";

// Where the valve art in fixtures.ts puts things.
const PIVOT_X = 1501;
const PIVOT_Y = 320;
const HANDLE_LENGTH = 71;

// Handle angle per level, in degrees clockwise from pointing right. Off is
// across the pipe (closed). Each notch swings it further toward pointing down
// along the pipe, the way real quarter-turn gas valves read as open.
const HANDLE_ANGLE = [0, 30, 60, 90];

// Gas flow: dots travel along the hose toward the burner, faster at higher
// levels. Gas is invisible, so this is a cartoon of it.
const DOT_SPACING = 34;
const DOT_SPEED = [0, 60, 120, 210]; // pixels per second, by level

// The valve handle (click to turn it one notch) and the gas flowing through
// the hose. Reads GasValveModel and redraws to match.
export class GasValve {
  private handle: Phaser.GameObjects.Graphics;
  private flow: Phaser.GameObjects.Graphics;
  private hose: Phaser.Curves.QuadraticBezier;
  private flowOffset = 0;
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
    this.flow = scene.add.graphics().setDepth(depth);
    this.hose = new Phaser.Curves.QuadraticBezier(
      ...(HOSE_PATH.map(([x, y]) => new Phaser.Math.Vector2(x, y)) as [
        Phaser.Math.Vector2,
        Phaser.Math.Vector2,
        Phaser.Math.Vector2,
      ]),
    );

    // Covers the wall plate and every position the handle swings through.
    this.handle
      .setInteractive(
        new Phaser.Geom.Rectangle(1455, 276, 130, 126),
        Phaser.Geom.Rectangle.Contains,
      )
      .on("pointerdown", () => {
        if (handlers.onClick() === false) return;
        this.model.click();
        this.drawHandle();
        handlers.onTurned();
      });

    this.drawHandle();
  }

  private drawHandle() {
    const angle = Phaser.Math.DegToRad(HANDLE_ANGLE[this.model.level]);
    const tipX = PIVOT_X + Math.cos(angle) * HANDLE_LENGTH;
    const tipY = PIVOT_Y + Math.sin(angle) * HANDLE_LENGTH;

    this.handle.clear();
    tube(this.handle, VALVE_HANDLE, [[PIVOT_X, PIVOT_Y], [tipX, tipY]], 16);
    ellipse(this.handle, METAL_DARK, PIVOT_X, PIVOT_Y, 26, 26, 4);
  }

  // Call every frame with the milliseconds since the last one.
  update(delta: number) {
    this.flow.clear();
    if (!this.model.on) return;

    // With reduced motion the dots still show gas is on, they just don't
    // travel.
    if (!this.reducedMotion) {
      this.flowOffset += (DOT_SPEED[this.model.level] * delta) / 1000;
    }

    // getPointAt spaces points by distance along the curve, not by the
    // curve's internal parameter, so the dots stay evenly spaced on the bend.
    const length = this.hose.getLength();
    const shift = this.flowOffset % DOT_SPACING;
    for (let d = shift; d < length; d += DOT_SPACING) {
      const point = this.hose.getPointAt(d / length);
      this.flow
        .fillStyle(HIGHLIGHT, 1)
        .fillCircle(point.x, point.y, 4)
        .lineStyle(2, INK, 1)
        .strokeCircle(point.x, point.y, 4);
    }
  }
}
