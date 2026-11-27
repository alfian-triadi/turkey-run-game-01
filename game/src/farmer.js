// Turkey Run — the farmer, Gus, who chases Pip from the left edge.
// Gus never catches Pip by speed alone: every stumble lets him lurch closer,
// and a clean stretch of running pushes him back. Lose all three lives and
// Gus finally grabs the turkey.

import { GROUND_Y } from './config.js';

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    // gap: how far behind the turkey Gus runs, in pixels. 0 means caught.
    this.gap = 150;
    this.x = 0;
    this.runCycle = 0;
    this.lunge = 0;
  }

  get width() {
    return 84;
  }

  get height() {
    return 148;
  }

  get top() {
    return GROUND_Y - this.height;
  }

  // Called when the turkey stumbles: Gus closes in with a lunge.
  closeIn(pixels) {
    this.gap = Math.max(0, this.gap - pixels);
    this.lunge = 18;
  }

  update(turkeyX, stumbling) {
    this.runCycle += 0.26;
    if (this.lunge > 0) this.lunge -= 1;
    // A clean run slowly rebuilds the lead; a stumble keeps Gus close.
    if (!stumbling) this.gap = Math.min(170, this.gap + 0.25);
    this.x = turkeyX - this.gap - this.width / 2 - 30 + this.lunge * 0.6;
  }

  // How close the danger is, 0 (far away) to 1 (breathing down Pip's neck).
  get threat() {
    return 1 - this.gap / 170;
  }
}
