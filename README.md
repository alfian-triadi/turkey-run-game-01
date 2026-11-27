[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/alfian-triadi/turkey-run-game-01/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/alfian-triadi/turkey-run-game-01/reward.svg)](https://make.fun/c/turkey-run-game-01)

# Turkey Run — The Great Thanksgiving Escape

Pip the turkey is on the menu tonight. Run, jump and slide through the
farmyard, the barn and the kitchen itself — dodge the hot oven and the
carving knife, grab corn for points, and outrun Gus the farmer for 1500 m
to reach the woods. Three stumbles and Gus catches you.

An original 2D canvas game built for the
[make.fun turkey escape game bounty](https://make.fun/c/turkey-run-game-01).
No libraries, no network requests, no image or audio files: every picture
is drawn in canvas and every sound is synthesized with WebAudio.

## How to play

- **Space / ↑ / W / click** — jump
- **↓ / S** — slide under hay bales
- **Enter** — start / restart
- **P** — pause · **M** — mute

## How to run

```sh
node serve.ts
# open http://localhost:8080 in a desktop browser
```

The entry program is `main.ts` (Node 22): it copies `game/` and
`screenshots/` to the output directory and writes `dossier.json`.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — the page, a 1280×720 canvas
- `game/src/main.js` — states, loop, scoring, collisions
- `game/src/config.js` — tuning numbers and the three stages
- `game/src/turkey.js` — Pip, the player
- `game/src/farmer.js` — Gus, the chaser
- `game/src/obstacles.js` — ovens, knives, fences, hay, corn
- `game/src/render.js` — all canvas art, HUD and screens
- `game/src/audio.js` — synthesized sounds (WebAudio)
- `game/src/input.js` — keyboard and mouse
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=`)
- `screenshots/` — real renders of the game itself
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

MIT licensed.
