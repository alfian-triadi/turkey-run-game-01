// Turkey Run — every picture the game draws, in one place: the farmyard,
// barn and kitchen backdrops, Pip the turkey, Gus the farmer, the oven,
// the carving knife, the HUD, and the title and end screens. All art is
// drawn with canvas shapes — the game ships no image files at all.

import { GROUND_Y, VIEW_H, VIEW_W, stageFor } from './config.js';

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, message, x, y, size, color, align = 'center', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Trebuchet MS, Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(message, x, y);
}

function outlinedText(ctx, message, x, y, size, fill, stroke) {
  ctx.font = `bold ${size}px Trebuchet MS, Verdana, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 7;
  ctx.strokeStyle = stroke;
  ctx.strokeText(message, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(message, x, y);
}

export function drawBackground(ctx, stage, scrollX, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, stage.skyTop);
  sky.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);

  // Low autumn sun with a slow pulse.
  const sunPulse = 44 + Math.sin(time * 0.02) * 3;
  ctx.fillStyle = '#fff3c4';
  ellipse(ctx, 1080, 110, sunPulse + 16, sunPulse + 16);
  ctx.fillStyle = '#ffd94d';
  ellipse(ctx, 1080, 110, sunPulse, sunPulse);

  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 3; i += 1) {
    const cx = ((i * 460 - scrollX * 0.15) % 1500 + 1500) % 1500 - 120;
    ellipse(ctx, cx, 80 + i * 42, 70, 22);
    ellipse(ctx, cx + 44, 88 + i * 42, 54, 18);
  }

  if (stage.name === 'THE KITCHEN') {
    drawKitchenWall(ctx, scrollX);
  } else {
    drawFarmHills(ctx, stage, scrollX);
  }

  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = stage.groundDark;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 8);
  // Scuffed running track.
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let i = 0; i < 14; i += 1) {
    const gx = ((i * 97 - scrollX) % 1400 + 1400) % 1400 - 60;
    ctx.fillRect(gx, GROUND_Y + 46 + (i % 3) * 18, 46, 5);
  }
}

function drawFarmHills(ctx, stage, scrollX) {
  ctx.fillStyle = stage.accent;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 40) {
    const hill = Math.sin((x + scrollX * 0.4) * 0.008) * 26;
    ctx.lineTo(x, GROUND_Y - 60 - hill);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // A red barn on the horizon, and fence posts marching past.
  const barnX = 900 - ((scrollX * 0.5) % 1600);
  ctx.fillStyle = '#a33327';
  ctx.fillRect(barnX, GROUND_Y - 150, 150, 92);
  ctx.fillStyle = '#7c241c';
  ctx.beginPath();
  ctx.moveTo(barnX - 12, GROUND_Y - 148);
  ctx.lineTo(barnX + 75, GROUND_Y - 198);
  ctx.lineTo(barnX + 162, GROUND_Y - 148);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f6e3c2';
  ctx.fillRect(barnX + 58, GROUND_Y - 96, 34, 38);

  ctx.fillStyle = '#6e451f';
  for (let i = 0; i < 9; i += 1) {
    const fx = ((i * 160 - scrollX) % 1500 + 1500) % 1500 - 40;
    ctx.fillRect(fx, GROUND_Y - 52, 10, 52);
  }
  ctx.fillRect(0, GROUND_Y - 44, VIEW_W, 6);
  ctx.fillRect(0, GROUND_Y - 24, VIEW_W, 6);
}

function drawKitchenWall(ctx, scrollX) {
  // Chequered tile wall, a hanging pot rail and a window onto the farm.
  for (let row = 0; row < 7; row += 1) {
    for (let col = 0; col < 17; col += 1) {
      ctx.fillStyle = (row + col) % 2 === 0 ? '#f3e2c8' : '#e2b98d';
      ctx.fillRect(col * 80, row * 80, 80, 80);
    }
  }
  ctx.fillStyle = '#5f362b';
  ctx.fillRect(0, 330, VIEW_W, 10);
  ctx.fillStyle = '#3a3a3a';
  for (let i = 0; i < 4; i += 1) {
    const px = 180 + i * 260 - ((scrollX * 0.2) % 260);
    ctx.beginPath();
    ctx.arc(px, 392, 34, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(px - 40, 386, 80, 8);
  }
  ctx.fillStyle = '#bfe3ef';
  ctx.fillRect(70, 90, 190, 150);
  ctx.fillStyle = '#7a9b3f';
  ctx.fillRect(70, 210, 190, 30);
  ctx.fillStyle = '#f9c86e';
  ellipse(ctx, 165, 150, 34, 34);
}

export function drawTurkey(ctx, turkey, time) {
  const bob = turkey.onGround ? Math.sin(turkey.runCycle) * 3 : 0;
  const blink = turkey.invulnerable && Math.floor(time / 90) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.35;
  const cx = turkey.x;
  const cy = turkey.y - turkey.height / 2 + bob;
  const legSwing = turkey.onGround ? Math.sin(turkey.runCycle) * 14 : 8;

  // Tail feathers, fanned behind.
  ctx.fillStyle = '#8a5a2b';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(cx - 26, cy - 6);
    ctx.rotate(-0.5 + (i + 2) * 0.32);
    ellipse(ctx, -16, 0, 26, 9);
    ctx.restore();
  }
  ctx.fillStyle = '#c98f4e';
  for (let i = -1; i <= 1; i += 1) {
    ctx.save();
    ctx.translate(cx - 24, cy - 4);
    ctx.rotate(-0.4 + (i + 1) * 0.4);
    ellipse(ctx, -12, 0, 18, 7);
    ctx.restore();
  }

  // Body.
  ctx.fillStyle = '#a3662e';
  ellipse(ctx, cx, cy, 34, turkey.sliding ? 20 : 30);
  ctx.fillStyle = '#c98f4e';
  ellipse(ctx, cx + 6, cy + 8, 24, turkey.sliding ? 14 : 20);

  // Wing, flapping while running.
  const wingLift = turkey.onGround ? Math.sin(turkey.runCycle) * 5 : -8;
  ctx.fillStyle = '#7c4a1e';
  ctx.save();
  ctx.translate(cx - 4, cy - 2 + wingLift);
  ctx.rotate(turkey.onGround ? Math.sin(turkey.runCycle) * 0.25 : -0.5);
  ellipse(ctx, -6, 0, 20, 11);
  ctx.restore();

  // Legs.
  ctx.strokeStyle = '#e8a34c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - 8, cy + 26);
  ctx.lineTo(cx - 8 + legSwing, turkey.y + 2);
  ctx.moveTo(cx + 8, cy + 26);
  ctx.lineTo(cx + 8 - legSwing, turkey.y + 2);
  ctx.stroke();

  // Head, beak, wattle and worried eye.
  ctx.fillStyle = '#a3662e';
  ellipse(ctx, cx + 30, cy - 34, 15, 15);
  ctx.fillStyle = '#e8a34c';
  ctx.beginPath();
  ctx.moveTo(cx + 42, cy - 38);
  ctx.lineTo(cx + 56, cy - 32);
  ctx.lineTo(cx + 42, cy - 28);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c94f38';
  ellipse(ctx, cx + 40, cy - 22, 5, 9);
  ctx.fillStyle = '#ffffff';
  ellipse(ctx, cx + 34, cy - 40, 5, 6);
  ctx.fillStyle = '#222222';
  ellipse(ctx, cx + 36, cy - 40, 2.5, 3);
  ctx.globalAlpha = 1;
}

export function drawFarmer(ctx, farmer) {
  const cx = farmer.x + farmer.width / 2;
  const legSwing = Math.sin(farmer.runCycle) * 16;
  const bob = Math.abs(Math.sin(farmer.runCycle)) * 4;

  // Legs and boots, pumping hard.
  ctx.strokeStyle = '#3a4a6b';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(cx - 12, GROUND_Y - 52);
  ctx.lineTo(cx - 12 + legSwing, GROUND_Y - 2);
  ctx.moveTo(cx + 12, GROUND_Y - 52);
  ctx.lineTo(cx + 12 - legSwing, GROUND_Y - 2);
  ctx.stroke();
  ctx.fillStyle = '#5a3a1e';
  ctx.fillRect(cx - 20 + legSwing, GROUND_Y - 10, 20, 10);
  ctx.fillRect(cx + 4 - legSwing, GROUND_Y - 10, 20, 10);

  // Overalls and shirt.
  ctx.fillStyle = '#c94f38';
  roundRect(ctx, cx - 30, GROUND_Y - 118 + bob, 60, 66, 10);
  ctx.fill();
  ctx.fillStyle = '#3a4a6b';
  ctx.fillRect(cx - 30, GROUND_Y - 84 + bob, 60, 34);
  ctx.fillStyle = '#e8c96a';
  ctx.fillRect(cx - 24, GROUND_Y - 112 + bob, 8, 34);
  ctx.fillRect(cx + 16, GROUND_Y - 112 + bob, 8, 34);

  // Arms reaching forward, grabbing for the turkey.
  ctx.strokeStyle = '#c94f38';
  ctx.lineWidth = 10;
  const reach = 14 + Math.sin(farmer.runCycle * 1.4) * 6;
  ctx.beginPath();
  ctx.moveTo(cx + 18, GROUND_Y - 104 + bob);
  ctx.lineTo(cx + 52, GROUND_Y - 92 + bob + reach * 0.3);
  ctx.moveTo(cx + 18, GROUND_Y - 88 + bob);
  ctx.lineTo(cx + 50, GROUND_Y - 70 + bob + reach * 0.3);
  ctx.stroke();

  // Head, straw hat, moustache and a very determined frown.
  ctx.fillStyle = '#f2c184';
  ellipse(ctx, cx + 4, GROUND_Y - 136 + bob, 20, 21);
  ctx.fillStyle = '#e8c96a';
  ellipse(ctx, cx + 4, GROUND_Y - 152 + bob, 34, 8);
  ctx.fillRect(cx - 14, GROUND_Y - 172 + bob, 36, 22);
  ctx.fillStyle = '#5a3a1e';
  ctx.fillRect(cx - 16, GROUND_Y - 138 + bob, 40, 6);
  ctx.fillStyle = '#222222';
  ellipse(ctx, cx + 12, GROUND_Y - 140 + bob, 3, 3.5);
  ctx.strokeStyle = '#222222';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx + 2, GROUND_Y - 148 + bob);
  ctx.lineTo(cx + 18, GROUND_Y - 146 + bob);
  ctx.stroke();
}

export function drawOven(ctx, obstacle) {
  const { x, y, width, height } = obstacle;
  ctx.fillStyle = '#4a4a52';
  roundRect(ctx, x, y, width, height, 10);
  ctx.fill();
  ctx.fillStyle = '#6e6e78';
  roundRect(ctx, x + 8, y + 8, width - 16, 34, 6);
  ctx.fill();
  // Glowing door window: something is roasting in there, and it is not Pip.
  ctx.fillStyle = '#ff9a3d';
  roundRect(ctx, x + 14, y + 52, width - 28, 44, 6);
  ctx.fill();
  ctx.fillStyle = '#c94f38';
  ellipse(ctx, x + width / 2, y + 74, 16, 10);
  ctx.fillStyle = '#222222';
  ctx.fillRect(x + 14, y + 46, width - 28, 3);
  // Knobs and a warning wisp of heat.
  ctx.fillStyle = '#d9d9d9';
  for (let i = 0; i < 3; i += 1) {
    ellipse(ctx, x + 24 + i * 24, y + 26, 7, 7);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 24, y - 6);
  ctx.quadraticCurveTo(x + 30, y - 22, x + 24, y - 34);
  ctx.moveTo(x + 58, y - 6);
  ctx.quadraticCurveTo(x + 64, y - 24, x + 58, y - 36);
  ctx.stroke();
  text(ctx, 'HOT!', x + width / 2, y + height - 10, 15, '#ffffff');
}

export function drawKnife(ctx, obstacle, time) {
  const { x, y, width, height } = obstacle;
  const sway = Math.sin(time * 0.006 + obstacle.wobble) * 0.16;
  ctx.save();
  ctx.translate(x + width / 2, y + height / 2);
  ctx.rotate(sway);
  // Blade, glinting.
  ctx.fillStyle = '#dfe6ee';
  ctx.beginPath();
  ctx.moveTo(-8, -height / 2 + 8);
  ctx.lineTo(10, -height / 2 + 26);
  ctx.lineTo(10, 6);
  ctx.lineTo(-8, 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-4, -height / 2 + 14, 4, 56);
  // Wooden handle, stuck in the ground.
  ctx.fillStyle = '#6e451f';
  roundRect(ctx, -9, 18, 20, 44, 6);
  ctx.fill();
  ctx.fillStyle = '#a3662e';
  ctx.fillRect(-9, 30, 20, 4);
  ctx.fillRect(-9, 44, 20, 4);
  ctx.restore();
  text(ctx, '!', x + width / 2, y - 18, 26, '#c94f38');
}

export function drawFence(ctx, obstacle) {
  const { x, y, width, height } = obstacle;
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(x, y, 12, height);
  ctx.fillRect(x + width - 12, y, 12, height);
  ctx.fillRect(x, y + 12, width, 10);
  ctx.fillRect(x, y + height - 22, width, 10);
}

export function drawHay(ctx, obstacle) {
  const { x, y, width, height } = obstacle;
  ctx.fillStyle = '#d9a441';
  roundRect(ctx, x, y, width, height, 18);
  ctx.fill();
  ctx.strokeStyle = '#a67c2e';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 12 + i * 12);
    ctx.lineTo(x + width - 12, y + 12 + i * 12);
    ctx.stroke();
  }
}

export function drawCorn(ctx, corn, time) {
  const bob = Math.sin(time * 0.008 + corn.bob) * 4;
  const cx = corn.x + corn.width / 2;
  const cy = corn.y + corn.height / 2 + bob;
  ctx.fillStyle = '#3f7a2e';
  ctx.beginPath();
  ctx.moveTo(cx - 12, cy + 8);
  ctx.lineTo(cx - 26, cy + 22);
  ctx.lineTo(cx - 8, cy + 20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ellipse(ctx, cx, cy, 13, 18);
  ctx.fillStyle = '#e8a34c';
  for (let i = -1; i <= 1; i += 1) {
    ctx.fillRect(cx + i * 7 - 1, cy - 14, 2, 28);
  }
  ctx.fillStyle = '#3f7a2e';
  ellipse(ctx, cx, cy + 16, 12, 6);
}

export function drawHud(ctx, game) {
  // Top bar: score left, distance mid-left, stage mid-right, lives right.
  ctx.fillStyle = 'rgba(40,24,12,0.82)';
  roundRect(ctx, 16, 14, VIEW_W - 32, 64, 12);
  ctx.fill();
  text(ctx, `SCORE  ${Math.floor(game.score)}`, 36, 46, 24, '#ffd94d', 'left');
  text(ctx, `DISTANCE  ${Math.floor(game.distance)} m / 1500 m`, 300, 46, 22, '#ffffff', 'left');
  text(ctx, game.stage.banner, 800, 46, 20, '#f9c86e');
  // Lives as hearts.
  for (let i = 0; i < 3; i += 1) {
    const hx = 1064 + i * 40;
    const hy = 46;
    ctx.fillStyle = i < game.lives ? '#e84a5f' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 10);
    ctx.bezierCurveTo(hx - 16, hy - 6, hx - 6, hy - 16, hx, hy - 6);
    ctx.bezierCurveTo(hx + 6, hy - 16, hx + 16, hy - 6, hx, hy + 10);
    ctx.fill();
  }
  text(ctx, 'LIVES', 1010, 46, 16, '#ffffff', 'left');

  // Farmer threat meter, bottom left: how close Gus is.
  ctx.fillStyle = 'rgba(40,24,12,0.82)';
  roundRect(ctx, 16, VIEW_H - 58, 330, 42, 10);
  ctx.fill();
  text(ctx, 'FARMER', 30, VIEW_H - 37, 17, '#ffffff', 'left');
  const meterW = 200;
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(118, VIEW_H - 48, meterW, 20);
  ctx.fillStyle = game.farmer.threat > 0.66 ? '#e84a5f' : '#e8a34c';
  ctx.fillRect(118, VIEW_H - 48, meterW * game.farmer.threat, 20);
  // The meter label sits above the bar instead of overlapping it.
  text(ctx, game.farmer.threat > 0.66 ? 'HE IS RIGHT BEHIND YOU!' : 'keep running…', 118, VIEW_H - 66, 15, '#ffffff', 'left');

  if (game.stageBannerTimer > 0) {
    ctx.globalAlpha = Math.min(1, game.stageBannerTimer / 30);
    outlinedText(ctx, game.stage.banner, VIEW_W / 2, 150, 44, '#ffffff', '#5f362b');
    ctx.globalAlpha = 1;
  }
  if (game.muted) text(ctx, 'MUTED (M)', VIEW_W - 24, VIEW_H - 80, 16, '#ffffff', 'right');
}

export function drawTitleScreen(ctx, time) {
  ctx.fillStyle = 'rgba(40,24,12,0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  outlinedText(ctx, 'TURKEY RUN', VIEW_W / 2, 168, 92, '#ffd94d', '#5f362b');
  outlinedText(ctx, 'The Great Thanksgiving Escape', VIEW_W / 2, 246, 36, '#ffffff', '#5f362b');
  text(ctx, 'Pip the turkey is on the menu tonight. Run, jump, slide —', VIEW_W / 2, 312, 24, '#ffffff');
  text(ctx, 'and whatever you do, do NOT become dinner.', VIEW_W / 2, 344, 24, '#ffffff');
  const pulse = 0.75 + Math.sin(time * 0.006) * 0.25;
  ctx.globalAlpha = pulse;
  outlinedText(ctx, 'PRESS SPACE OR CLICK TO RUN', VIEW_W / 2, 430, 34, '#ffffff', '#5f362b');
  ctx.globalAlpha = 1;
  text(ctx, 'SPACE / ↑ / CLICK — jump      ↓ / S — slide under hay', VIEW_W / 2, 500, 20, '#ffe9b8');
  text(ctx, 'Grab corn for points · Dodge the oven and the carving knife · Outrun Gus the farmer', VIEW_W / 2, 534, 20, '#ffe9b8');
  text(ctx, 'Escape 1500 m to the woods — 3 stumbles and Gus catches you', VIEW_W / 2, 568, 20, '#ffe9b8');
  text(ctx, 'P — pause · M — mute', VIEW_W / 2, 620, 17, '#ffe9b8');
}

export function drawEndScreen(ctx, game) {
  ctx.fillStyle = 'rgba(40,24,12,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (game.state === 'escaped') {
    outlinedText(ctx, 'YOU ESCAPED!', VIEW_W / 2, 190, 84, '#8fd14f', '#2e4a12');
    text(ctx, 'Pip made it to the woods — no turkey dinner tonight!', VIEW_W / 2, 268, 26, '#ffffff');
    text(ctx, 'Gus is still looking for you. Best stay hidden till spring.', VIEW_W / 2, 302, 22, '#ffe9b8');
  } else {
    outlinedText(ctx, 'CAUGHT!', VIEW_W / 2, 190, 84, '#e84a5f', '#4a0f16');
    text(ctx, 'Gus got you… and the oven was already hot.', VIEW_W / 2, 268, 26, '#ffffff');
    text(ctx, 'Thanksgiving dinner is served. Better luck next run!', VIEW_W / 2, 302, 22, '#ffe9b8');
  }
  text(ctx, `FINAL SCORE  ${Math.floor(game.score)}      DISTANCE  ${Math.floor(game.distance)} m`, VIEW_W / 2, 380, 28, '#ffd94d');
  text(ctx, `Corn munched: ${game.cornEaten}   ·   Best score: ${game.bestScore}`, VIEW_W / 2, 424, 22, '#ffffff');
  const pulse = 0.75 + Math.sin(game.time * 0.006) * 0.25;
  ctx.globalAlpha = pulse;
  outlinedText(ctx, 'PRESS ENTER OR CLICK TO RUN AGAIN', VIEW_W / 2, 510, 30, '#ffffff', '#5f362b');
  ctx.globalAlpha = 1;
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(40,24,12,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  outlinedText(ctx, 'PAUSED', VIEW_W / 2, VIEW_H / 2 - 20, 64, '#ffffff', '#5f362b');
  text(ctx, 'Press P to keep running', VIEW_W / 2, VIEW_H / 2 + 46, 22, '#ffe9b8');
}
