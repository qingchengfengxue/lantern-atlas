// Space view: the chart, the ship, the lantern sweep and the places worth reaching.

import { SECTORS } from './config.js';
import { clamp, randomAt } from './rng.js';
import { clockLabel } from './state.js';

const FONT = '"Segoe UI", "Microsoft YaHei", system-ui, sans-serif';

function starfield(ctx, state, cameraX, cameraY, width, height) {
  const sky = ctx.createLinearGradient(0, 0, width, height);
  sky.addColorStop(0, '#080d20');
  sky.addColorStop(0.5, '#0b1229');
  sky.addColorStop(1, '#130d25');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  const clouds = [
    { x: 480, y: 300, r: 420, color: 'rgba(88,64,140,0.16)' },
    { x: 1420, y: 520, r: 480, color: 'rgba(28,104,120,0.14)' },
    { x: 2220, y: 1120, r: 420, color: 'rgba(120,72,110,0.12)' },
  ];
  for (const cloud of clouds) {
    const x = cloud.x - cameraX;
    const y = cloud.y - cameraY;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, cloud.r);
    glow.addColorStop(0, cloud.color);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - cloud.r, y - cloud.r, cloud.r * 2, cloud.r * 2);
  }

  for (let i = 0; i < 420; i++) {
    const x = randomAt(state.seed, i) * 2700 - cameraX * (0.25 + (i % 3) * 0.12);
    const y = randomAt(state.seed + 91, i) * 1700 - cameraY * (0.25 + (i % 3) * 0.12);
    const wrappedX = ((x % width) + width) % width;
    const wrappedY = ((y % height) + height) % height;
    const size = i % 17 === 0 ? 1.8 : 0.8;
    ctx.globalAlpha = 0.28 + randomAt(state.seed + 7, i) * 0.58;
    ctx.fillStyle = i % 11 === 0 ? '#ffd9a0' : '#d8e9ff';
    ctx.fillRect(wrappedX, wrappedY, size, size);
  }
  ctx.globalAlpha = 1;
}

function sectorBands(ctx, cameraX, height) {
  ctx.save();
  ctx.font = `600 14px ${FONT}`;
  for (const sector of SECTORS) {
    const x = sector.x0 - cameraX;
    ctx.strokeStyle = `${sector.color}22`;
    ctx.setLineDash([6, 12]);
    ctx.beginPath();
    ctx.moveTo(x, 58);
    ctx.lineTo(x, height - 56);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = `${sector.color}99`;
    ctx.fillText(sector.name, x + 12, 84);
  }
  ctx.restore();
}

function drawWorld(ctx, world, x, y, state) {
  const r = world.r;
  ctx.save();

  const halo = ctx.createRadialGradient(x, y, r * 0.7, x, y, r * 2.5);
  halo.addColorStop(0, `${world.band}44`);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.5, 0, Math.PI * 2);
  ctx.fill();

  if (world.id === 'meridian' || world.id === 'emberfall' || world.id === 'orison') {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.28);
    ctx.strokeStyle = world.id === 'meridian' ? '#d6c4ff88' : '#ffd9a866';
    ctx.lineWidth = world.id === 'meridian' ? 9 : 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.62, r * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  const body = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.25);
  body.addColorStop(0, `hsl(${world.hue} 72% 66%)`);
  body.addColorStop(0.55, world.band);
  body.addColorStop(1, `hsl(${world.hue} 60% 18%)`);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = '#050814';
  for (let i = 0; i < 5; i++) {
    const bandY = y - r + ((i + 0.6) / 5) * r * 2;
    ctx.fillRect(x - r, bandY + Math.sin(i * 2 + world.index) * 5, r * 2, r * 0.18);
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  ctx.strokeStyle = world.charted ? '#7fe3d0' : '#f5d48a';
  ctx.lineWidth = world.charted ? 2.5 : 1.5;
  ctx.setLineDash(world.charted ? [] : [5, 5]);
  ctx.beginPath();
  ctx.arc(x, y, r + 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.font = `700 17px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillStyle = world.charted ? '#c8fff1' : '#f3e8d0';
  ctx.fillText(world.name, x, y + r + 29);
  ctx.font = `13px ${FONT}`;
  ctx.fillStyle = '#8fa4c4';
  ctx.fillText(world.charted ? `${world.sites.filter((s) => s.sampled).length}/${world.sites.length} sites · charted` : world.kind.trim(), x, y + r + 47);
  ctx.textAlign = 'left';

  for (const site of world.sites) {
    const sx = site.x - (state.cameraX ?? 0);
    const sy = site.y - (state.cameraY ?? 0);
    if (sx < -40 || sx > 1240 || sy < 40 || sy > 740) continue;
    ctx.fillStyle = site.sampled ? '#7fe3d0' : '#f5b562';
    ctx.beginPath();
    ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
    ctx.fill();
    if (state.upgrades.has('beacon') || site.scanned) {
      ctx.font = `12px ${FONT}`;
      ctx.fillStyle = '#a8bbd6';
      ctx.fillText(site.name, sx + 8, sy + 4);
    }
  }
  ctx.restore();
}

function drawAnomaly(ctx, anomaly, x, y, state) {
  ctx.save();
  const pulse = 0.6 + Math.sin(state.time * 1.8 + anomaly.seed) * 0.08;
  const glow = ctx.createRadialGradient(x, y, anomaly.r * 0.2, x, y, anomaly.r * 1.15);
  glow.addColorStop(0, anomaly.kind === 'hazard' ? `rgba(255,103,110,${0.16 * pulse})` : `rgba(127,227,208,${0.14 * pulse})`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, anomaly.r * 1.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = anomaly.kind === 'hazard' ? '#ff747e88' : '#7fe3d088';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 9]);
  ctx.beginPath();
  ctx.arc(x, y, anomaly.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = `700 13px ${FONT}`;
  ctx.fillStyle = anomaly.kind === 'hazard' ? '#ff9aa2' : '#a8f0e2';
  ctx.textAlign = 'center';
  ctx.fillText(anomaly.scanned ? anomaly.name : `? ${anomaly.name.split(' ')[0]} SIGNAL`, x, y - anomaly.r - 10);
  ctx.textAlign = 'left';
  ctx.restore();
}

function drawSurveyRoutes(ctx, state) {
  const charted = state.worlds.filter((world) => world.charted);
  ctx.save();
  ctx.strokeStyle = '#7fe3d033';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([3, 9]);
  for (let i = 1; i < charted.length; i++) {
    const a = charted[i - 1];
    const b = charted[i];
    if (Math.hypot(a.x - b.x, a.y - b.y) > 620) continue;
    ctx.beginPath();
    ctx.moveTo(a.x - (state.cameraX ?? 0), a.y - (state.cameraY ?? 0));
    ctx.lineTo(b.x - (state.cameraX ?? 0), b.y - (state.cameraY ?? 0));
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
}

function drawAsteroidBelt(ctx, state, cameraX, cameraY, width, height) {
  ctx.save();
  for (let i = 0; i < 120; i++) {
    const angle = randomAt(state.seed + 31, i) * Math.PI * 2;
    const radius = 150 + randomAt(state.seed + 47, i) * 230;
    const x = 930 + Math.cos(angle) * radius * 1.25 - cameraX;
    const y = 660 + Math.sin(angle) * radius * 0.65 - cameraY;
    if (x < -10 || x > width + 10 || y < 60 || y > height - 50) continue;
    const size = 1.5 + randomAt(state.seed + 59, i) * 3.5;
    ctx.fillStyle = i % 5 === 0 ? '#f5d48a88' : '#8fa4c466';
    ctx.beginPath();
    ctx.moveTo(x - size, y + size * 0.5);
    ctx.lineTo(x, y - size);
    ctx.lineTo(x + size, y + size * 0.6);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawDrone(ctx, state) {
  if (!state.upgrades.has('drone')) return;
  const ship = state.ship;
  const x = ship.x - (state.cameraX ?? 0) + Math.cos(state.time * 2) * 54 + 44;
  const y = ship.y - (state.cameraY ?? 0) + Math.sin(state.time * 2) * 36 - 34;
  ctx.save();
  ctx.strokeStyle = '#7fe3d088';
  ctx.lineWidth = 1;
  ctx.setLineDash([2, 5]);
  ctx.beginPath();
  ctx.moveTo(ship.x - (state.cameraX ?? 0), ship.y - (state.cameraY ?? 0));
  ctx.lineTo(x, y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#bffff0';
  ctx.beginPath();
  ctx.moveTo(x, y - 6);
  ctx.lineTo(x + 5, y);
  ctx.lineTo(x, y + 6);
  ctx.lineTo(x - 5, y);
  ctx.closePath();
  ctx.fill();
  ctx.font = `700 10px ${FONT}`;
  ctx.fillStyle = '#7fe3d0';
  ctx.fillText('DRONE', x + 8, y + 4);
  ctx.restore();
}

function drawGate(ctx, state) {
  const gate = state.gate;
  const x = gate.x - (state.cameraX ?? 0);
  const y = gate.y - (state.cameraY ?? 0);
  ctx.save();
  ctx.strokeStyle = '#f5d48a66';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(x, y + i * 26 - 26, 28 + i * 8, Math.PI, 0);
    ctx.stroke();
  }
  ctx.font = `700 13px ${FONT}`;
  ctx.fillStyle = '#f5d48a';
  ctx.textAlign = 'center';
  ctx.fillText(gate.passed ? 'GATE · CROSSED' : 'MERIDIAN GATE', x, y + 72);
  ctx.textAlign = 'left';
  ctx.restore();
}

function drawShip(ctx, state) {
  const ship = state.ship;
  const x = ship.x - (state.cameraX ?? 0);
  const y = ship.y - (state.cameraY ?? 0);

  ctx.save();
  ctx.strokeStyle = '#7fe3d055';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < ship.trail.length; i++) {
    const point = ship.trail[i];
    const px = point.x - (state.cameraX ?? 0);
    const py = point.y - (state.cameraY ?? 0);
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();

  ctx.translate(x, y);
  ctx.rotate(ship.angle);
  const lamp = ctx.createRadialGradient(-4, 0, 0, -4, 0, 62);
  lamp.addColorStop(0, 'rgba(255,210,130,0.55)');
  lamp.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = lamp;
  ctx.beginPath();
  ctx.arc(-4, 0, 62, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e9f4ff';
  ctx.strokeStyle = '#f5b562';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(22, 0);
  ctx.lineTo(-12, -11);
  ctx.lineTo(-7, 0);
  ctx.lineTo(-12, 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f5b562';
  ctx.beginPath();
  ctx.arc(-4, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();

  const flame = 10 + Math.sin(state.time * 22) * 3;
  ctx.fillStyle = '#7fe3d0';
  ctx.beginPath();
  ctx.moveTo(-10, -4);
  ctx.lineTo(-10 - flame, 0);
  ctx.lineTo(-10, 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.font = `700 13px ${FONT}`;
  ctx.fillStyle = '#e9f4ff';
  ctx.fillText('NIGHTJAR', x + 20, y - 14);
}

function drawScan(ctx, state) {
  if (!state.ship.scanTarget || state.ship.scanProgress <= 0) return;
  const ship = state.ship;
  const sx = ship.x - (state.cameraX ?? 0);
  const sy = ship.y - (state.cameraY ?? 0);
  const tx = (state.ship.scanTarget.x ?? ship.x) - (state.cameraX ?? 0);
  const ty = (state.ship.scanTarget.y ?? ship.y) - (state.cameraY ?? 0);
  const radius = state.upgrades.has('lens') ? 240 : 195;
  const progress = clamp(state.ship.scanProgress / 100, 0, 1);

  ctx.save();
  ctx.strokeStyle = '#7fe3d022';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(sx, sy, radius, 0, Math.PI * 2);
  ctx.stroke();

  const beam = ctx.createLinearGradient(sx, sy, tx, ty);
  beam.addColorStop(0, 'rgba(127,227,208,0.55)');
  beam.addColorStop(1, 'rgba(127,227,208,0.06)');
  ctx.strokeStyle = beam;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(tx, ty);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = '#7fe3d0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(sx, sy, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
  ctx.stroke();

  ctx.fillStyle = '#081d22';
  ctx.strokeStyle = '#7fe3d0';
  ctx.lineWidth = 1.5;
  ctx.fillRect(tx - 76, ty - 74, 152, 24);
  ctx.strokeRect(tx - 76, ty - 74, 152, 24);
  ctx.font = `700 13px ${FONT}`;
  ctx.fillStyle = '#bffff0';
  ctx.textAlign = 'center';
  const label = state.ship.scanTarget.name ?? 'SURVEY';
  ctx.fillText(`${label.slice(0, 18)} · ${Math.floor(progress * 100)}%`, tx, ty - 57);
  ctx.textAlign = 'left';
  ctx.restore();
}

function drawWaypoint(ctx, state) {
  if (!state.waypoint) return;
  const x = state.waypoint.x - (state.cameraX ?? 0);
  const y = state.waypoint.y - (state.cameraY ?? 0);
  ctx.save();
  ctx.strokeStyle = '#f5d48a66';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([3, 6]);
  ctx.beginPath();
  ctx.moveTo(state.ship.x - (state.cameraX ?? 0), state.ship.y - (state.cameraY ?? 0));
  ctx.lineTo(x, y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = '#f5d48a';
  ctx.beginPath();
  ctx.arc(x, y, 12, 0, Math.PI * 2);
  ctx.moveTo(x - 18, y);
  ctx.lineTo(x + 18, y);
  ctx.moveTo(x, y - 18);
  ctx.lineTo(x, y + 18);
  ctx.stroke();
  ctx.restore();
}

export function drawSpace(ctx, state, width, height) {
  const cameraX = state.cameraX ?? clamp(state.ship.x - width * 0.42, 0, 2700 - width);
  const cameraY = state.cameraY ?? clamp(state.ship.y - height * 0.5, 0, 1600 - height);
  state.cameraX = cameraX;
  state.cameraY = cameraY;

  starfield(ctx, state, cameraX, cameraY, width, height);
  sectorBands(ctx, cameraX, height);
  drawSurveyRoutes(ctx, state);
  drawAsteroidBelt(ctx, state, cameraX, cameraY, width, height);
  drawGate(ctx, state);
  for (const anomaly of state.anomalies) {
    const x = anomaly.x - cameraX;
    const y = anomaly.y - cameraY;
    if (x < -200 || x > width + 200 || y < -200 || y > height + 200) continue;
    drawAnomaly(ctx, anomaly, x, y, state);
  }
  for (const world of state.worlds) {
    const x = world.x - cameraX;
    const y = world.y - cameraY;
    if (x < -220 || x > width + 220 || y < -220 || y > height + 220) continue;
    drawWorld(ctx, world, x, y, state);
  }
  drawWaypoint(ctx, state);
  drawScan(ctx, state);
  drawShip(ctx, state);
  drawDrone(ctx, state);

  ctx.save();
  ctx.font = `600 12px ${FONT}`;
  ctx.fillStyle = '#8fa4c4';
  ctx.fillText(`DAY ${state.day}/9 · ${clockLabel(state)} · LANTERN ${state.ship.scanProgress > 0 ? 'SWEEPING' : 'IDLE'}`, 24, height - 22);
  ctx.restore();
}
