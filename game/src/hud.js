// Interface: resources, nearest contact, star chart, discovery log and contracts.

import { clamp, distance } from './rng.js';
import { clockLabel } from './state.js';
import { nearestWorld } from './ship.js';

const FONT = '"Segoe UI", "Microsoft YaHei", system-ui, sans-serif';

function panel(ctx, x, y, w, h, alpha = 0.86) {
  ctx.fillStyle = `rgba(7,13,30,${alpha})`;
  ctx.strokeStyle = '#6d83a855';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();
}

function label(ctx, text, x, y, color = '#8fa4c4', size = 12, weight = '600') {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function bar(ctx, x, y, w, h, value, color, background = '#24304a') {
  ctx.fillStyle = background;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 3);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, Math.max(2, w * clamp(value, 0, 1)), h, 3);
  ctx.fill();
}

function drawTopBar(ctx, state, width) {
  panel(ctx, 0, 0, width, 62, 0.9);
  ctx.fillStyle = '#f5b562';
  ctx.beginPath();
  ctx.arc(30, 31, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0b1229';
  ctx.font = `800 16px ${FONT}`;
  ctx.fillText('L', 25, 37);

  label(ctx, 'LANTERN ATLAS', 56, 27, '#f3e8d0', 20, '800');
  label(ctx, 'THE HOLLOW TIDE SURVEY', 57, 46, '#8fa4c4', 11, '600');

  const charted = state.worlds.filter((world) => world.charted).length;
  const sites = state.worlds.flatMap((w) => w.sites).filter((s) => s.sampled).length;
  label(ctx, `CHARTED ${charted}/12 · SITES ${sites}/36 · FEATS ${state.feats.size}/12`, 300, 31, '#c8d8ef', 14, '700');
  label(ctx, `DAY ${state.day}/9 · ${clockLabel(state)} · ${state.mode === 'surface' ? 'ROVER SURVEY' : 'DEEP SPACE'}`, 300, 49, '#8fa4c4', 12, '600');

  const chips = [
    { name: 'WICK', value: `${Math.floor(state.ship.wick)}/${state.ship.wickMax}`, color: '#f5b562' },
    { name: 'GLOW', value: `${state.ship.glow}`, color: '#7fe3d0' },
    { name: 'SAMPLES', value: `${state.ship.samples}`, color: '#a9d8f2' },
    { name: 'RELICS', value: `${state.ship.relics}/3`, color: '#f4d58b' },
    { name: 'HULL', value: `${Math.floor(state.ship.hull)}%`, color: state.ship.hull > 50 ? '#93dca7' : '#ff8b95' },
  ];
  const chipWidth = 104;
  const startX = width - 16 - chips.length * chipWidth;
  chips.forEach((chip, index) => {
    const x = startX + index * chipWidth;
    ctx.fillStyle = 'rgba(24,36,62,0.85)';
    ctx.beginPath();
    ctx.roundRect(x, 10, chipWidth - 8, 42, 6);
    ctx.fill();
    label(ctx, chip.name, x + 10, 26, '#8fa4c4', 10, '700');
    label(ctx, chip.value, x + 10, 44, chip.color, 16, '800');
  });
}

function drawStarChart(ctx, state, x, y, w, h) {
  ctx.fillStyle = 'rgba(12,21,42,0.9)';
  ctx.strokeStyle = '#6d83a855';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.fill();
  ctx.stroke();

  const mapX = (wx) => x + 8 + (wx / 2700) * (w - 16);
  const mapY = (wy) => y + 8 + (wy / 1600) * (h - 16);

  for (const sector of [{ x0: 0, x1: 980 }, { x0: 980, x1: 1880 }, { x0: 1880, x1: 2700 }]) {
    ctx.fillStyle = 'rgba(127,227,208,0.035)';
    ctx.fillRect(mapX(sector.x0), y + 8, mapX(sector.x1) - mapX(sector.x0), h - 16);
  }
  for (const anomaly of state.anomalies) {
    ctx.fillStyle = anomaly.kind === 'hazard' ? '#ff747e55' : '#7fe3d055';
    ctx.beginPath();
    ctx.arc(mapX(anomaly.x), mapY(anomaly.y), 5, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const world of state.worlds) {
    ctx.fillStyle = world.charted ? '#7fe3d0' : '#e0bb7e';
    ctx.beginPath();
    ctx.arc(mapX(world.x), mapY(world.y), world.charted ? 4 : 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(mapX(state.ship.x), mapY(state.ship.y), 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(mapX(state.ship.x), mapY(state.ship.y), 7, 0, Math.PI * 2);
  ctx.stroke();

  if (state.waypoint) {
    ctx.fillStyle = '#f5d48a';
    ctx.fillRect(mapX(state.waypoint.x) - 2, mapY(state.waypoint.y) - 2, 4, 4);
  }
}

function drawRightPanel(ctx, state, width, height) {
  const w = 292;
  const x = width - w - 18;
  const y = 76;
  panel(ctx, x, y, w, height - 140);

  label(ctx, 'SHIP · NIGHTJAR', x + 16, y + 24, '#f3e8d0', 14, '800');
  ctx.textAlign = 'right';
  label(ctx, `DAY ${state.day}/9 · ${clockLabel(state)}`, x + w - 16, y + 24, '#8fa4c4', 12, '600');
  ctx.textAlign = 'left';

  label(ctx, 'WICK', x + 16, y + 50, '#f5b562', 11);
  bar(ctx, x + 64, y + 42, w - 120, 8, state.ship.wick / state.ship.wickMax, '#f5b562');
  ctx.textAlign = 'right';
  label(ctx, `${Math.floor(state.ship.wick)}/${state.ship.wickMax}`, x + w - 16, y + 50, '#f5b562', 11, '700');
  ctx.textAlign = 'left';
  label(ctx, 'HULL', x + 16, y + 74, '#93dca7', 11);
  bar(ctx, x + 64, y + 66, w - 120, 8, state.ship.hull / 100, '#93dca7');
  ctx.textAlign = 'right';
  label(ctx, `${Math.floor(state.ship.hull)}%`, x + w - 16, y + 74, '#93dca7', 11, '700');
  ctx.textAlign = 'left';

  const mini = [
    { name: 'GLOW', value: state.ship.glow, color: '#7fe3d0' },
    { name: 'SAMPLES', value: state.ship.samples, color: '#a9d8f2' },
    { name: 'RELICS', value: `${state.ship.relics}/3`, color: '#f4d58b' },
  ];
  mini.forEach((item, index) => {
    const bx = x + 14 + index * ((w - 28) / 3);
    ctx.fillStyle = 'rgba(24,36,62,0.9)';
    ctx.beginPath();
    ctx.roundRect(bx, y + 86, (w - 36) / 3, 48, 6);
    ctx.fill();
    label(ctx, item.name, bx + 10, y + 104, '#8fa4c4', 10);
    label(ctx, String(item.value), bx + 10, y + 126, item.color, 17, '800');
  });

  const nearest = nearestWorld(state);
  const world = nearest.world;
  label(ctx, 'NEAREST CONTACT', x + 16, y + 162, '#8fa4c4', 11);
  label(ctx, world.name, x + 16, y + 187, '#f3e8d0', 18, '800');
  label(ctx, `${world.kind.trim()} · ${Math.round(nearest.distance)} km`, x + 16, y + 209, '#a8bbd6', 12);
  const yieldText = `YIELD ${world.yield.toUpperCase()} · ${world.sites.length} SITES`;
  label(ctx, yieldText.length > 34 ? `${yieldText.slice(0, 33)}…` : yieldText, x + 16, y + 229, '#f5b562', 11, '700');

  label(ctx, 'STAR CHART', x + 16, y + 264, '#8fa4c4', 11);
  drawStarChart(ctx, state, x + 14, y + 274, w - 28, 116);

  label(ctx, 'DISCOVERY LOG', x + 16, y + 414, '#8fa4c4', 11);
  ctx.textAlign = 'right';
  label(ctx, `${state.log.length} ENTRIES`, x + w - 16, y + 414, '#8fa4c4', 10, '600');
  ctx.textAlign = 'left';
  let ly = y + 436;
  for (const entry of state.log.slice(0, 4)) {
    const kindColor = entry.kind === 'RELIC' ? '#f4d58b' : entry.kind === 'FEAT' ? '#b9a4ff' : entry.kind === 'CONTRACT' ? '#7fe3d0' : entry.kind === 'WARN' ? '#ff9aa2' : '#a8bbd6';
    label(ctx, entry.time, x + 16, ly, '#60708e', 10);
    label(ctx, entry.kind, x + 54, ly, kindColor, 10, '800');
    ctx.font = `12px ${FONT}`;
    ctx.fillStyle = '#d7e3f5';
    const text = entry.text.length > 30 ? `${entry.text.slice(0, 29)}…` : entry.text;
    ctx.fillText(text, x + 16, ly + 15);
    ly += 34;
  }

  const activeRefits = [...state.upgrades].slice(-2);
  const activeFeats = [...state.feats].slice(-2);
  label(ctx, 'REFITS', x + 16, height - 104, '#8fa4c4', 10);
  label(ctx, activeRefits.length ? activeRefits.map((id) => state.refitList.find((r) => r.id === id)?.name).join(' / ') : 'NONE — PRESS T', x + 68, height - 104, '#f5d48a', 10, '700');
  label(ctx, 'FEATS', x + 16, height - 82, '#8fa4c4', 10);
  label(ctx, activeFeats.length ? activeFeats.map((id) => state.featList.find((f) => f.id === id)?.name).join(' / ') : 'NONE YET', x + 68, height - 82, '#b9a4ff', 10, '700');
}

function drawLeftPanel(ctx, state, height) {
  const x = 18;
  const y = height - 246;
  const w = 286;
  panel(ctx, x, y, w, 174, 0.84);
  const contract = state.contracts.find((item) => !item.done) ?? state.contracts[state.contracts.length - 1];
  label(ctx, 'GUILD CONTRACT', x + 14, y + 24, '#f5b562', 11, '800');
  label(ctx, contract.name, x + 14, y + 48, '#f3e8d0', 17, '800');
  label(ctx, contract.desc, x + 14, y + 70, '#a8bbd6', 12);
  label(ctx, `${contract.progress} / ${contract.id === 'survey-three' ? 3 : contract.id === 'glass-ledger' ? 6 : contract.id === 'home-delivery' ? 60 : contract.id === 'quiet-chart' ? 4 : contract.id === 'storm-witness' ? 2 : 1}  ·  +${contract.reward} GLOW`, x + 14, y + 92, '#7fe3d0', 12, '700');
  bar(ctx, x + 14, y + 102, w - 28, 5, contract.progress / (contract.id === 'home-delivery' ? 60 : contract.id === 'glass-ledger' ? 6 : contract.id === 'survey-three' ? 3 : contract.id === 'quiet-chart' ? 4 : contract.id === 'storm-witness' ? 2 : 1), '#7fe3d0');

  const charted = state.worlds.filter((item) => item.charted).length;
  label(ctx, `NEXT: ${charted < 3 ? 'CHART THREE WORLDS' : charted < 12 ? 'PUSH INTO THE NEXT SECTOR' : 'BRING THREE RELICS HOME'}`, x + 14, y + 130, '#f5d48a', 11, '700');
  label(ctx, 'THE LANTERN KEEPS WHAT YOU FIND.', x + 14, y + 154, '#60708e', 10);
}

function drawRefitOverlay(ctx, state, width, height) {
  const w = 620;
  const h = 400;
  const x = (width - w) / 2;
  const y = (height - h) / 2;
  panel(ctx, x, y, w, h, 0.96);
  label(ctx, 'NIGHTJAR REFIT BAY', x + 26, y + 40, '#f3e8d0', 22, '800');
  label(ctx, `GLOW ${state.ship.glow}  ·  BUY WITH GLOW  ·  T TO CLOSE`, x + 26, y + 66, '#8fa4c4', 12);
  state.refitList.forEach((refit, index) => {
    const col = index % 3;
    const row = Math.floor(index / 3);
    const bx = x + 26 + col * 192;
    const by = y + 88 + row * 96;
    const owned = state.upgrades.has(refit.id);
    ctx.fillStyle = owned ? 'rgba(127,227,208,0.10)' : 'rgba(24,36,62,0.9)';
    ctx.strokeStyle = owned ? '#7fe3d0' : '#6d83a855';
    ctx.beginPath();
    ctx.roundRect(bx, by, 176, 82, 6);
    ctx.fill();
    ctx.stroke();
    label(ctx, `${index + 1}. ${refit.name}`, bx + 12, by + 26, owned ? '#7fe3d0' : '#f3e8d0', 14, '800');
    label(ctx, refit.desc, bx + 12, by + 48, '#a8bbd6', 11);
    label(ctx, owned ? 'FITTED' : `${refit.cost} GLOW`, bx + 12, by + 70, owned ? '#7fe3d0' : '#f5b562', 11, '700');
  });
}

function drawFeatRibbon(ctx, state, width) {
  const feats = [...state.feats];
  if (!feats.length) return;
  let x = 340;
  for (const id of feats.slice(0, 8)) {
    const feat = state.featList.find((item) => item.id === id);
    if (!feat) continue;
    label(ctx, `◆ ${feat.name}`, x, 46, '#b9a4ff', 11, '700');
    x += ctx.measureText(`◆ ${feat.name}`).width + 14;
    if (x > width - 320) break;
  }
}

export function drawHud(ctx, state, width, height) {
  drawTopBar(ctx, state, width);
  if (state.mode === 'space') {
    drawRightPanel(ctx, state, width, height);
    drawLeftPanel(ctx, state, height);
  } else {
    panel(ctx, width - 310, 76, 292, 250);
    label(ctx, 'ROVER MANIFEST', width - 294, 104, '#f3e8d0', 15, '800');
    label(ctx, `WORLD ${state.worlds.find((w) => w.id === state.rover.worldId)?.name ?? ''}`, width - 294, 130, '#a8bbd6', 12);
    label(ctx, `SAMPLES THIS WALK  ${state.rover.samples}`, width - 294, 158, '#a9d8f2', 13, '700');
    label(ctx, `SHIP GLOW  ${state.ship.glow}`, width - 294, 184, '#7fe3d0', 13, '700');
    label(ctx, `RELICS  ${state.ship.relics}/3`, width - 294, 210, '#f4d58b', 13, '700');
    label(ctx, 'BRING SAMPLES BACK TO THE CHART.', width - 294, 244, '#60708e', 11);
    panel(ctx, 18, 160, 440, 72, 0.84);
    label(ctx, 'A / D  DRIVE', 34, 188, '#e9f4ff', 13, '700');
    label(ctx, 'SPACE  LANTERN SWEEP', 160, 188, '#e9f4ff', 13, '700');
    label(ctx, 'E  SAMPLE', 34, 216, '#e9f4ff', 13, '700');
    label(ctx, 'F  RETURN TO SHIP', 160, 216, '#e9f4ff', 13, '700');
  }

  if (state.showRefits) drawRefitOverlay(ctx, state, width, height);

  if (state.time < state.messageUntil) {
    const text = state.message;
    ctx.font = `700 15px ${FONT}`;
    const w = Math.min(ctx.measureText(text).width + 40, width - 80);
    panel(ctx, (width - w) / 2, height - 92, w, 38, 0.94);
    label(ctx, text, (width - w) / 2 + 20, height - 67, state.messageKind === 'warn' ? '#ff9aa2' : '#d8fff2', 15, '700');
  } else {
    panel(ctx, 300, height - 52, width - 620, 40, 0.72);
    label(ctx, state.mode === 'space'
      ? 'WASD THRUST · SHIFT FOLD · SPACE SCAN · E LAND · F SAMPLE · CLICK COURSE · T REFITS · M SOUND · P PAUSE'
      : 'A/D DRIVE · SPACE SWEEP · E SAMPLE · F RETURN · M SOUND',
      314, height - 27, '#9fb2cc', 12, '600');
  }
}
