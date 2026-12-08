import Phaser from "phaser";
import { INK } from "../palette";
import { ellipse, poly } from "./ink";

// The player's hand: a dino claw, since the player is a small guy in a
// dinosaur hoodie (SPEC.md → Player & cursor). It's drawn in two layers so
// it can wrap around what it holds: the palm, cuff and curled fingers go
// behind the held thing, and the thumb goes in front of it.
//
// Both are drawn around (0, 0), the grip point, with the part being held
// running along the x axis. The palm sits below it (+y), the fingers curl
// over the top from behind, and the thumb crosses in front.

export const CLAW_GREEN = 0x8fcf6f;
const CLAW_SHADE = 0x6fae54;
const HOODIE = 0x5f9e4f;
const CLAW_TIP = 0xfbf3df;
const INK_WIDTH = 3;

// Behind the held thing: the hoodie cuff, the palm, and three fingers
// curled over the top, their claws poking up past it.
export function drawClawBack(g: Phaser.GameObjects.Graphics) {
  // The hoodie sleeve's cuff, where the arm comes in.
  poly(g, HOODIE, [[-15, 24], [15, 24], [17, 46], [-17, 46]], INK_WIDTH);
  ellipse(g, CLAW_GREEN, 0, 14, 38, 30, INK_WIDTH);
  for (const [fx, fy] of [[-12, -9], [0, -12], [12, -9]]) {
    claw(g, fx - 2, fy - 7, -0.35);
    ellipse(g, CLAW_SHADE, fx, fy, 13, 18, INK_WIDTH);
  }
}

// In front of the held thing: the thumb, from the palm up across it.
export function drawClawFront(g: Phaser.GameObjects.Graphics) {
  claw(g, -9, -3, -0.9);
  // A short fat stroke with round ends, outlined: ink first, then green.
  for (const [width, color] of [[9 + INK_WIDTH * 2, INK], [9, CLAW_GREEN]] as const) {
    g.lineStyle(width, color, 1).lineBetween(9, 16, -6, 1);
    g.fillStyle(color, 1).fillCircle(9, 16, width / 2).fillCircle(-6, 1, width / 2);
  }
}

// One small curved claw tip at (x, y), pointing `angle` radians from
// straight up.
function claw(g: Phaser.GameObjects.Graphics, x: number, y: number, angle: number) {
  const tip = new Phaser.Math.Vector2(0, -8).rotate(angle);
  const side = new Phaser.Math.Vector2(3.5, 0).rotate(angle);
  g.fillStyle(CLAW_TIP, 1).fillTriangle(x - side.x, y - side.y, x + side.x, y + side.y, x + tip.x, y + tip.y);
  g.lineStyle(2, INK, 1).strokeTriangle(x - side.x, y - side.y, x + side.x, y + side.y, x + tip.x, y + tip.y);
}
