// Turkey Run — shared tuning numbers and stage table.
// One place holds every magic number so the rest of the game reads plainly.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600;
export const TURKEY_X = 230;
export const ESCAPE_DISTANCE = 1500;
export const START_LIVES = 3;

export const PHYSICS = {
  gravity: 0.85,
  jumpVelocity: -16.5,
  slideTime: 26,
  runBobSpeed: 0.22,
};

// Speed grows as the turkey gets further from the farm.
export function runSpeed(distanceMeters) {
  return 6.2 + Math.min(distanceMeters / 1500, 1) * 3.4;
}

// Three legs of the escape: farmyard, barn, then the kitchen itself.
export const STAGES = [
  {
    name: 'THE FARMYARD',
    from: 0,
    skyTop: '#f9c86e',
    skyBottom: '#fde9b8',
    ground: '#c98f4e',
    groundDark: '#a96f33',
    accent: '#7a9b3f',
    banner: 'STAGE 1 — THE FARMYARD',
  },
  {
    name: 'THE BARN',
    from: 500,
    skyTop: '#e8a34c',
    skyBottom: '#f6d493',
    ground: '#8a5a2b',
    groundDark: '#6e451f',
    accent: '#d9a441',
    banner: 'STAGE 2 — THE BARN',
  },
  {
    name: 'THE KITCHEN',
    from: 1000,
    skyTop: '#d97b4f',
    skyBottom: '#f2c184',
    ground: '#7c4a3a',
    groundDark: '#5f362b',
    accent: '#c94f38',
    banner: 'FINAL STAGE — THE KITCHEN',
  },
];

export function stageFor(distanceMeters) {
  let current = STAGES[0];
  for (const stage of STAGES) {
    if (distanceMeters >= stage.from) current = stage;
  }
  return current;
}

// Points: corn is a snack, distance is survival, escaping is everything.
export const POINTS = {
  corn: 25,
  meter: 1,
  escapeBonus: 1000,
};
