// Turkey Run — deterministic screenshot scenes, driven by the URL.
// ?shot=title | play | kitchen | caught | escaped, with ?seed=N.
// Only the screenshot script uses these; a player opening index.html
// normally always lands on the title screen.

import { makeRng } from './random.js';
import { makeCorn, makeObstacle } from './obstacles.js';
import { GROUND_Y } from './config.js';

function seedGame(game, seed) {
  game.rng = makeRng(seed);
  game.field.rng = game.rng;
  game.field.reset();
}

function placeThreats(game, kinds) {
  // Put one hazard of each named kind mid-screen so the shot reads at once.
  let x = 560;
  for (const kind of kinds) {
    game.field.obstacles.push(makeObstacle(kind, x, game.rng));
    x += 260;
  }
  game.field.corns.push(makeCorn(760, GROUND_Y - 130));
  game.field.corns.push(makeCorn(820, GROUND_Y - 130));
}

export function applyShot(game) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return null;
  const seed = Number.parseInt(params.get('seed') || '7', 10) || 7;
  seedGame(game, seed);

  if (shot === 'title') {
    game.state = 'title';
    game.scrollX = 320;
    game.field.obstacles.push(makeObstacle('hay', 980, game.rng));
    game.field.obstacles.push(makeObstacle('fence', 1150, game.rng));
    return shot;
  }

  if (shot === 'play') {
    game.start();
    game.turkey.invulnerableTimer = 99999;
    game.fastForward(150);
    game.turkey.invulnerableTimer = 0;
    placeThreats(game, ['oven', 'knife']);
    game.farmer.closeIn(40);
    return shot;
  }

  if (shot === 'kitchen') {
    game.start();
    game.distance = 1180;
    game.score = 1240;
    game.cornEaten = 14;
    game.turkey.invulnerableTimer = 99999;
    game.fastForward(420);
    game.turkey.invulnerableTimer = 0;
    placeThreats(game, ['oven', 'knife', 'oven']);
    game.farmer.closeIn(70);
    game.lives = 2;
    return shot;
  }

  if (shot === 'caught') {
    game.start();
    game.fastForward(200);
    game.lives = 0;
    game.distance = 640;
    game.score = 512;
    game.cornEaten = 6;
    game.state = 'caught';
    game.bestScore = 512;
    return shot;
  }

  if (shot === 'escaped') {
    game.start();
    game.fastForward(200);
    game.distance = 1500;
    game.score = 2480;
    game.cornEaten = 21;
    game.state = 'escaped';
    game.bestScore = 2480;
    return shot;
  }

  return null;
}
