// Turkey Run — the player: a turkey called Pip who would rather not be dinner.
// Pip runs in place while the world scrolls past; jumping and sliding are
// the only moves, and a short invulnerability window follows every hit.

import { GROUND_Y, PHYSICS, TURKEY_X } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = TURKEY_X;
    this.y = GROUND_Y;
    this.vy = 0;
    this.onGround = true;
    this.sliding = false;
    this.slideTimer = 0;
    this.invulnerableTimer = 0;
    this.runCycle = 0;
    this.gobbled = false;
  }

  get width() {
    return 64;
  }

  get height() {
    return this.sliding ? 44 : 78;
  }

  get top() {
    return this.y - this.height;
  }

  get bottom() {
    return this.y;
  }

  get left() {
    return this.x - this.width / 2;
  }

  get right() {
    return this.x + this.width / 2;
  }

  jump(sounds) {
    if (!this.onGround) return false;
    this.vy = PHYSICS.jumpVelocity;
    this.onGround = false;
    this.sliding = false;
    if (sounds) sounds.jump();
    return true;
  }

  slide(sounds) {
    if (!this.onGround || this.sliding) return false;
    this.sliding = true;
    this.slideTimer = PHYSICS.slideTime;
    if (sounds) sounds.slide();
    return true;
  }

  markHit() {
    this.invulnerableTimer = 70;
  }

  get invulnerable() {
    return this.invulnerableTimer > 0;
  }

  update(distanceMeters) {
    this.runCycle += 0.22 + Math.min(distanceMeters / 1500, 1) * 0.12;
    if (!this.onGround) {
      this.vy += PHYSICS.gravity;
      this.y += this.vy;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y;
        this.vy = 0;
        this.onGround = true;
      }
    }
    if (this.sliding) {
      this.slideTimer -= 1;
      if (this.slideTimer <= 0) this.sliding = false;
    }
    if (this.invulnerableTimer > 0) this.invulnerableTimer -= 1;
  }
}
