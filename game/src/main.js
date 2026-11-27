// Turkey Run — the game itself: states, the loop, scoring and collisions.
// Title → running → caught or escaped, with a restart from any end screen.
// The loop runs on requestAnimationFrame; fastForward steps it headlessly
// so screenshots can be taken of a run already in progress.

import {
  ESCAPE_DISTANCE,
  GROUND_Y,
  POINTS,
  START_LIVES,
  VIEW_H,
  VIEW_W,
  runSpeed,
  stageFor,
} from './config.js';
import { makeRng } from './random.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { ObstacleField } from './obstacles.js';
import {
  drawBackground,
  drawCorn,
  drawEndScreen,
  drawFarmer,
  drawFence,
  drawHay,
  drawHud,
  drawKnife,
  drawOven,
  drawPaused,
  drawTitleScreen,
  drawTurkey,
} from './render.js';
import { applyShot } from './shots.js';

export class TurkeyRunGame {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sounds = new SoundBank();
    this.rng = makeRng((Date.now() % 2147483647) + 1);
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.field = new ObstacleField(this.rng);
    this.state = 'title';
    this.score = 0;
    this.distance = 0;
    this.lives = START_LIVES;
    this.cornEaten = 0;
    this.bestScore = 0;
    this.scrollX = 0;
    this.time = 0;
    this.stage = stageFor(0);
    this.stageBannerTimer = 0;
    this.muted = false;
    this.shotMode = false;
    this.input = new Input(canvas, {
      jump: () => this.pressJump(),
      slide: () => this.pressSlide(),
      confirm: () => this.pressConfirm(),
      restart: () => this.pressRestart(),
      pause: () => this.pressPause(),
      mute: () => this.pressMute(),
    });
    this.lastTick = 0;
    this.loop = this.loop.bind(this);
  }

  get stageBanner() {
    return this.stage.banner;
  }

  start() {
    this.turkey.reset();
    this.farmer.reset();
    this.field.reset();
    this.score = 0;
    this.distance = 0;
    this.lives = START_LIVES;
    this.cornEaten = 0;
    this.scrollX = 0;
    this.stage = stageFor(0);
    this.stageBannerTimer = 90;
    this.state = 'play';
    this.sounds.unlock();
    this.sounds.gobble();
  }

  pressJump() {
    if (this.state === 'title' || this.state === 'caught' || this.state === 'escaped') {
      this.start();
      return;
    }
    if (this.state === 'play') this.turkey.jump(this.sounds);
  }

  pressSlide() {
    if (this.state === 'play') this.turkey.slide(this.sounds);
  }

  pressConfirm() {
    if (this.state !== 'play') this.start();
  }

  pressRestart() {
    if (this.state !== 'title') this.start();
  }

  pressPause() {
    if (this.state === 'play') this.state = 'paused';
    else if (this.state === 'paused') this.state = 'play';
  }

  pressMute() {
    this.muted = this.sounds.toggleMute();
  }

  update() {
    this.time += 1;
    if (this.state !== 'play') return;
    const speed = runSpeed(this.distance);
    this.distance += speed * 0.016;
    this.score += POINTS.meter * 0.016 * speed * 0.12;
    this.scrollX += speed;

    const nextStage = stageFor(this.distance);
    if (nextStage !== this.stage) {
      this.stage = nextStage;
      this.stageBannerTimer = 120;
      this.sounds.stageUp();
    }
    if (this.stageBannerTimer > 0) this.stageBannerTimer -= 1;

    this.turkey.update(this.distance);
    this.farmer.update(this.turkey.x, this.turkey.invulnerable);
    this.field.update(speed, this.distance);

    for (const corn of this.field.corns) {
      if (corn.taken) continue;
      const box = { x: corn.x, y: corn.y, width: corn.width, height: corn.height };
      if (ObstacleField.overlaps(this.turkey, box)) {
        corn.taken = true;
        this.cornEaten += 1;
        this.score += POINTS.corn;
        this.sounds.pickupCorn();
      }
    }

    for (const obstacle of this.field.obstacles) {
      if (obstacle.passed) continue;
      if (obstacle.x + obstacle.width < this.turkey.x - 40) obstacle.passed = true;
      const box = { x: obstacle.x, y: obstacle.y, width: obstacle.width, height: obstacle.height };
      if (!this.turkey.invulnerable && ObstacleField.overlaps(this.turkey, box)) {
        this.onStumble(obstacle);
      }
    }

    if (this.distance >= ESCAPE_DISTANCE) {
      this.state = 'escaped';
      this.score += POINTS.escapeBonus;
      this.bestScore = Math.max(this.bestScore, Math.floor(this.score));
      this.sounds.escapedFanfare();
    }
  }

  onStumble(obstacle) {
    this.lives -= 1;
    this.turkey.markHit();
    this.farmer.closeIn(58);
    this.sounds.hit();
    if (this.lives <= 0) {
      this.state = 'caught';
      this.bestScore = Math.max(this.bestScore, Math.floor(this.score));
      this.sounds.caughtSting();
    }
  }

  draw() {
    const ctx = this.ctx;
    drawBackground(ctx, this.stage, this.scrollX, this.time);
    for (const corn of this.field.corns) drawCorn(ctx, corn, this.time);
    for (const obstacle of this.field.obstacles) {
      if (obstacle.kind === 'oven') drawOven(ctx, obstacle);
      else if (obstacle.kind === 'knife') drawKnife(ctx, obstacle, this.time);
      else if (obstacle.kind === 'fence') drawFence(ctx, obstacle);
      else drawHay(ctx, obstacle);
    }
    drawFarmer(ctx, this.farmer);
    drawTurkey(ctx, this.turkey, this.time);
    if (this.state === 'title') drawTitleScreen(ctx, this.time);
    if (this.state === 'play' || this.state === 'paused') drawHud(ctx, this);
    if (this.state === 'caught' || this.state === 'escaped') drawEndScreen(ctx, this);
    if (this.state === 'paused') drawPaused(ctx);
  }

  // Step the simulation without rendering: screenshots use it to reach a
  // lively moment, and the title screen uses it to idle the backdrop.
  fastForward(frames) {
    for (let i = 0; i < frames; i += 1) this.update();
  }

  loop(timestamp) {
    if (!this.lastTick) this.lastTick = timestamp;
    const steps = Math.min(3, Math.max(1, Math.round((timestamp - this.lastTick) / 16.7)));
    this.lastTick = timestamp;
    for (let i = 0; i < steps; i += 1) this.update();
    this.draw();
    window.requestAnimationFrame(this.loop);
  }

  run() {
    // A ?shot= URL pins a deterministic scene for screenshots; normal play
    // starts on the title screen with a fresh random seed.
    const shot = applyShot(this);
    if (!shot) window.requestAnimationFrame(this.loop);
    else {
      this.shotMode = true;
      this.draw();
      window.__turkeyShotReady = true;
    }
  }
}

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const game = new TurkeyRunGame(canvas);
// A handle for play-testing and for the screenshot script.
window.__turkeyGame = game;
game.run();
