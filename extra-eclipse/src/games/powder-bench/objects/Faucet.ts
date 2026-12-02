import Phaser from "phaser";
import { ellipse, tube } from "../art/ink";
import type { FaucetModel } from "../model/FaucetModel";
import { INK, INK_WIDTH, METAL, METAL_DARK, WATER } from "../palette";

// Where the faucet art in fixtures.ts puts things.
const HANDLE_PIVOT: [number, number] = [1655, 424];
const HANDLE_OFF_TIP: [number, number] = [1700, 410];
const HANDLE_ON_TIP: [number, number] = [1688, 388];
const SPOUT_X = 1725;
const SPOUT_Y = 352;
const BASIN_FLOOR_Y = 562;
const STREAM_WIDTH = 16;

// The faucet's moving parts: the lever handle (click to turn the water on or
// off) and the stream (clickable while it runs). It reads FaucetModel and
// redraws itself to match; it never decides the state on its own.
export class Faucet {
  private handle: Phaser.GameObjects.Graphics;
  private stream: Phaser.GameObjects.Graphics;

  constructor(
    scene: Phaser.Scene,
    private model: FaucetModel,
    handlers: {
      // Return false to ignore the click (e.g. something is being carried).
      onHandleClick: () => boolean | void;
      onWaterClick: () => void;
    },
    depths: { handle: number; stream: number },
  ) {
    this.handle = scene.add.graphics().setDepth(depths.handle);
    this.stream = scene.add.graphics().setDepth(depths.stream);

    // Graphics have no size, so each gets an explicit hit area, in scene
    // coordinates because the graphics themselves sit at (0, 0).
    this.handle
      .setInteractive(
        new Phaser.Geom.Rectangle(1638, 378, 80, 60),
        Phaser.Geom.Rectangle.Contains,
      )
      .on("pointerdown", () => {
        if (handlers.onHandleClick() === false) return;
        this.model.toggle();
        this.draw();
      });

    this.stream
      .setInteractive(
        // A little wider than the drawn stream: a 16px target is fiddly.
        new Phaser.Geom.Rectangle(
          SPOUT_X - STREAM_WIDTH * 1.5,
          SPOUT_Y,
          STREAM_WIDTH * 3,
          BASIN_FLOOR_Y - SPOUT_Y,
        ),
        Phaser.Geom.Rectangle.Contains,
      )
      .on("pointerdown", () => handlers.onWaterClick());

    this.draw();
  }

  draw() {
    const on = this.model.on;

    this.handle.clear();
    tube(this.handle, METAL, [HANDLE_PIVOT, on ? HANDLE_ON_TIP : HANDLE_OFF_TIP], 10);
    const [tipX, tipY] = on ? HANDLE_ON_TIP : HANDLE_OFF_TIP;
    ellipse(this.handle, METAL_DARK, tipX + 2, tipY - 1, 18, 18, 4);

    // Clearing the drawing doesn't remove the hit area, so switch input off
    // too, or the invisible stream would still swallow clicks.
    this.stream.clear();
    if (this.stream.input) this.stream.input.enabled = on;
    if (!on) return;
    const left = SPOUT_X - STREAM_WIDTH / 2;
    this.stream
      .fillStyle(WATER, 1)
      .fillRect(left, SPOUT_Y, STREAM_WIDTH, BASIN_FLOOR_Y - SPOUT_Y)
      .lineStyle(INK_WIDTH / 2, INK, 1)
      .lineBetween(left, SPOUT_Y, left, BASIN_FLOOR_Y)
      .lineBetween(left + STREAM_WIDTH, SPOUT_Y, left + STREAM_WIDTH, BASIN_FLOOR_Y);
    ellipse(this.stream, WATER, SPOUT_X, BASIN_FLOOR_Y, 44, 12, 3);
  }
}
