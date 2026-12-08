import Phaser from "phaser";

// Where the hand grips something in hand, in the scene: the point, and the
// direction (radians, like Phaser's rotation) of the part it closes around.
// The palm sits on that part's +90° side: below a handle held level, to the
// right of something upright.
export type Grip = { x: number; y: number; angle: number };

// Something upright (a beaker's wall, the plate's rim, the dropper) is
// gripped along a line pointing up, so the palm is on its right.
export const UPRIGHT_GRIP = -Math.PI / 2;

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
