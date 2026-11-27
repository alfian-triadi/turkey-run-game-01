// Turkey Run — every sound is synthesized with WebAudio, no audio files.
// The bank stays silent until the player first interacts (browser autoplay
// rules), and screenshot runs never touch it at all.

export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  unlock() {
    if (this.context) {
      if (this.context.state === 'suspended') void this.context.resume();
      return;
    }
    try {
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      this.context = new AudioContextClass();
    } catch (_error) {
      this.context = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(frequency, durationSec, type, volume, slideTo) {
    if (!this.context || this.muted) return;
    try {
      const now = this.context.currentTime;
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, now);
      if (slideTo) {
        oscillator.frequency.exponentialRampToValueAtTime(slideTo, now + durationSec);
      }
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
      oscillator.connect(gain);
      gain.connect(this.context.destination);
      oscillator.start(now);
      oscillator.stop(now + durationSec + 0.02);
    } catch (_error) {
      // A sound that cannot play must never break the game.
    }
  }

  // The turkey's signature: two quick descending gobbles.
  gobble() {
    this.tone(320, 0.09, 'square', 0.08, 180);
    window.setTimeout(() => this.tone(280, 0.12, 'square', 0.08, 140), 90);
  }

  jump() {
    this.tone(280, 0.16, 'sine', 0.1, 620);
  }

  slide() {
    this.tone(500, 0.12, 'triangle', 0.06, 220);
  }

  pickupCorn() {
    this.tone(660, 0.08, 'sine', 0.1);
    window.setTimeout(() => this.tone(880, 0.1, 'sine', 0.1), 70);
  }

  // A dull thud plus a low buzz when the turkey is hit.
  hit() {
    this.tone(140, 0.22, 'sawtooth', 0.14, 60);
    this.tone(90, 0.3, 'square', 0.1, 45);
  }

  stageUp() {
    [523, 659, 784].forEach((note, index) => {
      window.setTimeout(() => this.tone(note, 0.14, 'triangle', 0.09), index * 110);
    });
  }

  escapedFanfare() {
    [523, 659, 784, 1047, 1319].forEach((note, index) => {
      window.setTimeout(() => this.tone(note, 0.22, 'triangle', 0.1), index * 130);
    });
  }

  caughtSting() {
    [392, 330, 262, 196].forEach((note, index) => {
      window.setTimeout(() => this.tone(note, 0.3, 'sawtooth', 0.08), index * 170);
    });
  }
}
