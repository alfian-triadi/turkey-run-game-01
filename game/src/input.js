// Turkey Run — keyboard and mouse input, one small class.
// Space / Up / W jumps, Down / S slides, click does the same as Space.
// Enter starts and restarts, P pauses, M mutes.

export class Input {
  constructor(canvas, actions) {
    this.actions = actions;
    this.keysDown = new Set();
    this.onKeyDown = this.onKeyDown.bind(this);
    this.onKeyUp = this.onKeyUp.bind(this);
    this.onPointer = this.onPointer.bind(this);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    canvas.addEventListener('pointerdown', this.onPointer);
    canvas.addEventListener('touchstart', this.onPointer, { passive: true });
  }

  isJumpKey(code) {
    return code === 'Space' || code === 'ArrowUp' || code === 'KeyW';
  }

  isSlideKey(code) {
    return code === 'ArrowDown' || code === 'KeyS';
  }

  onKeyDown(event) {
    if (this.isJumpKey(event.code) || this.isSlideKey(event.code)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    this.keysDown.add(event.code);
    if (this.isJumpKey(event.code)) this.actions.jump();
    else if (this.isSlideKey(event.code)) this.actions.slide();
    else if (event.code === 'Enter') this.actions.confirm();
    else if (event.code === 'KeyR') this.actions.restart();
    else if (event.code === 'KeyP') this.actions.pause();
    else if (event.code === 'KeyM') this.actions.mute();
  }

  onKeyUp(event) {
    this.keysDown.delete(event.code);
  }

  onPointer(event) {
    event.preventDefault();
    this.actions.jump();
  }
}
