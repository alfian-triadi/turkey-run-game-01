// Turkey Run — everything Pip must dodge or collect, and the spawner that
// lays the escape route: ovens to jump, carving knives to time, fences and
// hay bales to clear or slide under, and corn to grab for points.

import { GROUND_Y, VIEW_W } from './config.js';
import { pickFrom, rangeBetween } from './random.js';

const OVEN = { kind: 'oven', width: 96, height: 120 };
const KNIFE = { kind: 'knife', width: 46, height: 130 };
const FENCE = { kind: 'fence', width: 70, height: 64 };
const HAY = { kind: 'hay', width: 92, height: 58 };
const CORN = { kind: 'corn', width: 40, height: 46 };

export function makeObstacle(kind, x, rng) {
  const base =
    kind === 'oven' ? OVEN : kind === 'knife' ? KNIFE : kind === 'fence' ? FENCE : HAY;
  return {
    ...base,
    x,
    // Knives fall from above and stick in the ground; ovens stand on it.
    y: kind === 'knife' ? GROUND_Y - base.height + 26 : GROUND_Y - base.height,
    wobble: rng ? rng() * Math.PI * 2 : 0,
    passed: false,
  };
}

export function makeCorn(x, y) {
  return { ...CORN, x, y, taken: false, bob: Math.random() * Math.PI * 2 };
}

export class ObstacleField {
  constructor(rng) {
    this.rng = rng;
    this.obstacles = [];
    this.corns = [];
    this.nextSpawnX = 900;
    this.spawnGap = 420;
  }

  reset() {
    this.obstacles = [];
    this.corns = [];
    this.nextSpawnX = 900;
    this.spawnGap = 420;
  }

  // Lay one pattern ahead of the turkey: a hazard plus, often, a corn trail.
  spawnPattern(x, distanceMeters) {
    const stage = distanceMeters < 500 ? 0 : distanceMeters < 1000 ? 1 : 2;
    const pool =
      stage === 0
        ? ['fence', 'hay', 'knife', 'corn-row']
        : stage === 1
          ? ['oven', 'fence', 'knife', 'hay', 'corn-row']
          : ['oven', 'knife', 'oven', 'fence', 'hay', 'corn-row'];
    const choice = pickFrom(this.rng, pool);
    if (choice === 'corn-row') {
      for (let i = 0; i < 4; i += 1) {
        this.corns.push(makeCorn(x + i * 56, GROUND_Y - 120 - (i % 2) * 36));
      }
      return;
    }
    this.obstacles.push(makeObstacle(choice, x, this.rng));
    if (choice === 'oven' && this.rng() < 0.5) {
      this.corns.push(makeCorn(x + 130, GROUND_Y - 170));
    }
    if (choice === 'knife' && this.rng() < 0.4) {
      this.corns.push(makeCorn(x - 90, GROUND_Y - 90));
      this.corns.push(makeCorn(x - 40, GROUND_Y - 90));
    }
  }

  update(scrollSpeed, distanceMeters) {
    for (const obstacle of this.obstacles) obstacle.x -= scrollSpeed;
    for (const corn of this.corns) corn.x -= scrollSpeed;
    this.obstacles = this.obstacles.filter((o) => o.x + o.width > -80);
    this.corns = this.corns.filter((c) => c.x + c.width > -80 && !c.taken);
    this.nextSpawnX -= scrollSpeed;
    if (this.nextSpawnX <= VIEW_W + 40) {
      this.spawnPattern(VIEW_W + 120, distanceMeters);
      this.spawnGap = Math.max(
        300,
        460 - distanceMeters * 0.12 + rangeBetween(this.rng, -60, 90),
      );
      this.nextSpawnX = VIEW_W + 120 + this.spawnGap;
    }
  }

  // True when two boxes overlap, with a forgiving shrink so near misses feel fair.
  // `a` is the turkey (its y is its feet, so it carries a `bottom`); `b` is a
  // plain box with x, y, width and height.
  static overlaps(a, b) {
    const shrinkX = 10;
    const shrinkY = 8;
    const aBottom = a.bottom !== undefined ? a.bottom : a.y + a.height;
    return (
      a.left + shrinkX < b.x + b.width - shrinkX &&
      a.right - shrinkX > b.x + shrinkX &&
      a.top + shrinkY < b.y + b.height - shrinkY &&
      aBottom - shrinkY > b.y + shrinkY
    );
  }
}
