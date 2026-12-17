// The drawer under the counter. No Phaser, like the other models.

export class DrawerModel {
  open = false;

  toggle() {
    this.open = !this.open;
  }
}
