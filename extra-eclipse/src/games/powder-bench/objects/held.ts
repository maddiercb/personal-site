import Phaser from "phaser";

// How a splint or scoop is held: tilted like a pencil, working end down and
// to the left, handle up and to the right. Negative because Phaser angles
// turn clockwise (y points down).
export const HELD_ANGLE = -45;

// Where a point given in a container's own coordinates (before scale and
// rotation) ends up in the scene.
export function localToScene(thing: Phaser.GameObjects.Container, lx: number, ly: number) {
  const v = new Phaser.Math.Vector2(lx * thing.scaleX, ly * thing.scaleY).rotate(thing.rotation);
  return { x: thing.x + v.x, y: thing.y + v.y };
}

// Move a container, keeping its tilt and scale, so its own point (lx, ly)
// lands on (x, y).
export function placePointAt(
  thing: Phaser.GameObjects.Container,
  lx: number,
  ly: number,
  x: number,
  y: number,
) {
  const v = new Phaser.Math.Vector2(lx * thing.scaleX, ly * thing.scaleY).rotate(thing.rotation);
  thing.setPosition(x - v.x, y - v.y);
}
