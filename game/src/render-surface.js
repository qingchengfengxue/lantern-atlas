// Surface view: a rover, named sample sites and a horizon that belongs to the world.

import { clamp } from './rng.js';
import { surfaceHeight, surfaceSites } from './surface.js';

const FONT = '"Segoe UI", "Microsoft YaHei", system-ui, sans-serif';

export function drawSurface(ctx, state, width, height) {
  const world = state.worlds.find((item) => item.id === state.rover.worldId) ?? state.worlds[0];
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, `hsl(${world.hue} 48% 14%)`);
  sky.addColorStop(0.6, `hsl(${world.hue} 40% 22%)`);
  sky.addColorStop(1, `hsl(${world.hue} 32% 8%)`);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  const sun = ctx.createRadialGradient(880, 150, 8, 880, 150, 240);
  sun.addColorStop(0, 'rgba(255,226,164,0.55)');
  sun.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(640, -90, 480, 480);
  ctx.fillStyle = '#ffe3ac';
  ctx.beginPath();
  ctx.arc(880, 150, 26, 0, Math.PI * 2);
  ctx.fill();

  for (let layer = 0; layer < 3; layer++) {
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width; x += 12) {
      const y = 300 + layer * 62
        + Math.sin((x + state.rover.x * 0.12) * 0.008 + layer) * (26 - layer * 5)
        + Math.cos((x + layer * 100) * 0.021) * 12;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fillStyle = `hsla(${world.hue + layer * 6}, 30%, ${16 - layer * 2}%, 0.85)`;
    ctx.fill();
  }

  ctx.beginPath();
  ctx.moveTo(0, height);
  for (let x = 0; x <= width; x += 6) {
    const shifted = x + state.rover.x * 0.55;
    ctx.lineTo(x, surfaceHeight(world, shifted) + 110);
  }
  ctx.lineTo(width, height);
  ctx.closePath();
  const ground = ctx.createLinearGradient(0, 440, 0, height);
  ground.addColorStop(0, world.band);
  ground.addColorStop(1, `hsl(${world.hue} 42% 12%)`);
  ctx.fillStyle = ground;
  ctx.fill();

  ctx.strokeStyle = `${world.band}88`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= width; x += 6) {
    const shifted = x + state.rover.x * 0.55;
    const y = surfaceHeight(world, shifted) + 110;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();

  for (let rock = 0; rock < 26; rock++) {
    const x = ((rock * 97 + world.index * 53) % 1300) - 40;
    const shifted = x + state.rover.x * 0.55;
    const y = surfaceHeight(world, shifted) + 116 + (rock % 4) * 14;
    const size = 3 + (rock % 5) * 2;
    ctx.fillStyle = rock % 3 === 0 ? '#f5d48a55' : '#05081466';
    ctx.beginPath();
    ctx.ellipse(x, y, size * 1.6, size, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const sites = surfaceSites(world);
  const roverX = 300;
  for (const site of sites) {
    const x = site.x - state.rover.x * 0.55 + roverX;
    if (x < -90 || x > width + 90) continue;
    const y = surfaceHeight(world, site.x) + 108;
    ctx.strokeStyle = site.sampled ? '#7fe3d0' : '#f5d48a';
    ctx.fillStyle = site.sampled ? '#7fe3d099' : '#f5d48a55';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 20, y - 52);
    ctx.lineTo(x + 20, y - 52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y - 59, 4, 0, Math.PI * 2);
    ctx.fillStyle = site.sampled ? '#7fe3d0' : '#f5d48a';
    ctx.fill();

    ctx.font = `700 14px ${FONT}`;
    const name = site.name.toUpperCase();
    const textWidth = ctx.measureText(name).width;
    ctx.fillStyle = 'rgba(7,13,30,0.82)';
    ctx.beginPath();
    ctx.roundRect(x - textWidth / 2 - 10, y - 96, textWidth + 20, 26, 5);
    ctx.fill();
    ctx.fillStyle = '#e9f4ff';
    ctx.textAlign = 'center';
    ctx.fillText(name, x, y - 78);
    ctx.font = `12px ${FONT}`;
    ctx.fillStyle = '#a8bbd6';
    ctx.fillText(site.sampled ? 'SAMPLED' : world.yield.toUpperCase(), x, y - 62);
    ctx.textAlign = 'left';
  }

  const roverY = surfaceHeight(world, state.rover.x) + 96;
  ctx.save();
  ctx.translate(roverX, roverY);
  ctx.scale(state.rover.facing * 1.25, 1.25);
  ctx.fillStyle = '#e9f4ff';
  ctx.strokeStyle = '#f5b562';
  ctx.lineWidth = 2.5;
  ctx.fillRect(-34, -26, 64, 22);
  ctx.strokeRect(-34, -26, 64, 22);
  ctx.fillStyle = '#7fe3d0';
  ctx.fillRect(-10, -38, 26, 12);
  ctx.fillStyle = '#0b1229';
  ctx.beginPath();
  ctx.arc(-22, -2, 11, 0, Math.PI * 2);
  ctx.arc(22, -2, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8fa4c4';
  ctx.stroke();
  ctx.fillStyle = '#f5b562';
  ctx.beginPath();
  ctx.arc(12, -32, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const beam = ctx.createLinearGradient(roverX, roverY - 30, roverX + state.rover.facing * 260, roverY - 130);
  beam.addColorStop(0, 'rgba(255,210,130,0.28)');
  beam.addColorStop(1, 'rgba(255,210,130,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(roverX, roverY - 30);
  ctx.lineTo(roverX + state.rover.facing * 320, roverY - 150);
  ctx.lineTo(roverX + state.rover.facing * 320, roverY + 20);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#0b1229';
  ctx.strokeStyle = '#f5d48a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(760, 205, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f5d48a';
  ctx.beginPath();
  ctx.moveTo(775, 205);
  ctx.lineTo(762, 200);
  ctx.lineTo(762, 210);
  ctx.closePath();
  ctx.fill();
  ctx.font = `700 11px ${FONT}`;
  ctx.fillText('NIGHTJAR · ORBIT', 784, 209);

  ctx.font = `700 17px ${FONT}`;
  ctx.fillStyle = '#e9f4ff';
  ctx.fillText(world.name, 30, 116);
  ctx.font = `13px ${FONT}`;
  ctx.fillStyle = '#a8bbd6';
  ctx.fillText('ROVER SURVEY · A/D DRIVE · SPACE SWEEP · E SAMPLE · F RETURN', 30, 140);
  ctx.restore();
}
