// Flight, drift, fold-jumps, lantern scans, hazards and landings.

import { audio } from './audio.js';
import { chartWorld, grantFeat, hasUpgrade, pushLog, recoverRelic, sampleSite, showMessage, updateContracts } from './economy.js';
import { clamp, distance } from './rng.js';
import { enterSurface } from './surface.js';

export function nearestWorld(state, x = state.ship.x, y = state.ship.y) {
  let best = null;
  let bestDistance = Infinity;
  for (const world of state.worlds) {
    const d = distance(x, y, world.x, world.y) - world.r;
    if (d < bestDistance) { bestDistance = d; best = world; }
  }
  return { world: best, distance: bestDistance };
}

export function nearestSite(state, x = state.ship.x, y = state.ship.y) {
  let best = null;
  let bestDistance = Infinity;
  for (const world of state.worlds) {
    for (const site of world.sites) {
      const d = distance(x, y, site.x, site.y);
      if (d < bestDistance) { bestDistance = d; best = site; }
    }
  }
  return { site: best, distance: bestDistance };
}

export function nearestAnomaly(state, x = state.ship.x, y = state.ship.y) {
  let best = null;
  let bestDistance = Infinity;
  for (const anomaly of state.anomalies) {
    const d = distance(x, y, anomaly.x, anomaly.y) - anomaly.r;
    if (d < bestDistance) { bestDistance = d; best = anomaly; }
  }
  return { anomaly: best, distance: bestDistance };
}

function scanRadius(state) {
  return hasUpgrade(state, 'lens') ? 240 : 195;
}

function scanTargetFor(state) {
  const radius = scanRadius(state);
  const { world, distance: worldDistance } = nearestWorld(state);
  if (worldDistance < radius * 0.45 && !world.scanned) return world;
  const { anomaly, distance: anomalyDistance } = nearestAnomaly(state);
  if (anomalyDistance < radius * 0.6 && !anomaly.scanned) return anomaly;
  const { site, distance: siteDistance } = nearestSite(state);
  if (siteDistance < radius && !site.scanned) return site;
  if (worldDistance < radius * 0.8 && !world.charted) return world;
  return null;
}

function completeScan(state, target) {
  state.scanFlash = 1;
  audio.discover();
  if (target.kind === 'hazard' || target.kind === 'signal') {
    target.scanned = true;
    pushLog(state, 'SIGNAL', `${target.name}: ${target.effect}.`);
    showMessage(state, 'good', `SIGNAL · ${target.name}`);
    if (target.name === 'ION SQUALL' || target.name === 'VEIL SQUALL') {
      const contract = state.contracts.find((item) => item.id === 'storm-witness');
      if (contract) updateContracts(state);
    }
    return;
  }
  if (target.sites) {
    target.scanned = true;
    chartWorld(state, target);
    if (target.id === 'thalassa') grantFeat(state, 'deep-diver');
    return;
  }
  target.scanned = true;
  pushLog(state, 'SITE', `${target.name} surveyed. ${target.worldId} signal logged.`);
  showMessage(state, 'good', `SURVEYED · ${target.name}`);
  grantFeat(state, 'first-light');
}

export function fold(state) {
  const ship = state.ship;
  const cost = hasUpgrade(state, 'coil') ? 4 : 6;
  if (ship.foldCooldown > 0) return false;
  if (ship.wick < cost) {
    showMessage(state, 'warn', 'Not enough wick to fold.');
    return false;
  }
  ship.wick -= cost;
  ship.foldCooldown = 0.7;
  ship.vx += Math.cos(ship.angle) * 300;
  ship.vy += Math.sin(ship.angle) * 300;
  audio.fold();
  pushLog(state, 'FOLD', `Fold burn — ${cost} wick spent.`);
  return true;
}

export function land(state) {
  const { world, distance } = nearestWorld(state);
  if (!world || distance > 85) {
    showMessage(state, 'warn', 'Close to a world before landing.');
    return false;
  }
  state.ship.landed = world.id;
  enterSurface(state, world);
  audio.land();
  pushLog(state, 'LAND', `Rover down on ${world.name}. ${world.yield} in the regolith.`);
  showMessage(state, 'good', `LANDED · ${world.name}`);
  return true;
}

export function landAtNearestSite(state) {
  const { site, distance } = nearestSite(state);
  if (!site || distance > 70) {
    showMessage(state, 'warn', 'Move within range of a site to collect.');
    return false;
  }
  if (site.sampled) {
    showMessage(state, 'warn', `${site.name} is already in the log.`);
    return false;
  }
  sampleSite(state, site);
  audio.sample();
  updateContracts(state);
  return true;
}

function applyHazards(state, dt) {
  const ship = state.ship;
  let inSquall = false;
  for (const anomaly of state.anomalies) {
    if (anomaly.kind !== 'hazard') continue;
    if (distance(ship.x, ship.y, anomaly.x, anomaly.y) < anomaly.r) {
      inSquall = true;
      const damage = hasUpgrade(state, 'plating') ? 0.6 : 1.2;
      ship.wick = Math.max(0, ship.wick - 3.5 * dt);
      ship.hull = Math.max(0, ship.hull - damage * dt);
      ship.vx += Math.sin(state.time * 3 + anomaly.seed) * 26 * dt;
      ship.vy += Math.cos(state.time * 2 + anomaly.seed) * 26 * dt;
    }
  }
  if (inSquall) {
    state.squallTime += dt;
    if (state.squallTime > 1 && ship.hull > 50) grantFeat(state, 'storm-runner');
    if (Math.random() < dt * 0.6) audio.danger();
  } else {
    state.squallTime = 0;
  }
}

export function updateShip(state, input, dt) {
  const ship = state.ship;
  ship.foldCooldown = Math.max(0, ship.foldCooldown - dt);

  let thrustX = 0;
  let thrustY = 0;
  if (input.held('a')) thrustX -= 1;
  if (input.held('d')) thrustX += 1;
  if (input.held('w')) thrustY -= 1;
  if (input.held('s')) thrustY += 1;

  const manual = thrustX !== 0 || thrustY !== 0;
  if (!manual && state.waypoint) {
    const dx = state.waypoint.x - ship.x;
    const dy = state.waypoint.y - ship.y;
    const length = Math.hypot(dx, dy);
    if (length > 18) {
      thrustX = (dx / length) * 0.55;
      thrustY = (dy / length) * 0.55;
    } else {
      state.waypoint = null;
    }
  }

  const magnitude = Math.hypot(thrustX, thrustY);
  if (magnitude > 0) {
    const power = input.held('shift') ? 230 : 140;
    ship.vx += (thrustX / magnitude) * power * dt;
    ship.vy += (thrustY / magnitude) * power * dt;
    ship.angle = Math.atan2(thrustY, thrustX);
    if (Math.random() < dt * 8) audio.thrust();
  }

  ship.vx *= Math.pow(0.988, dt * 60);
  ship.vy *= Math.pow(0.988, dt * 60);
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  ship.x = clamp(ship.x, 30, 2670);
  ship.y = clamp(ship.y, 30, 1570);

  for (const world of state.worlds) {
    const surface = distance(ship.x, ship.y, world.x, world.y);
    if (surface < world.r + 14) {
      const angle = Math.atan2(ship.y - world.y, ship.x - world.x);
      ship.x = world.x + Math.cos(angle) * (world.r + 14);
      ship.y = world.y + Math.sin(angle) * (world.r + 14);
      ship.vx *= 0.36;
      ship.vy *= 0.36;
    }
  }

  applyHazards(state, dt);

  if (!state.gate.passed && ship.x > state.gate.x && Math.abs(ship.y - state.gate.y) < 210) {
    state.gate.passed = true;
    grantFeat(state, 'gate-passer');
    pushLog(state, 'GATE', 'Meridian Gate crossed. The Quiet Reach is open.');
  }

  if (input.tapped('shift') && !manual) fold(state);
  if (input.tapped('e')) land(state);
  if (input.tapped('f')) landAtNearestSite(state);
  if (input.pointer.clicked) {
    state.waypoint = { x: input.pointer.x + state.cameraX, y: input.pointer.y + state.cameraY };
    showMessage(state, 'hint', 'Course set — drifting to waypoint.', 2);
  }

  if (input.held(' ')) {
    const target = state.ship.scanTarget ?? scanTargetFor(state);
    state.ship.scanTarget = target;
    if (target) {
      state.ship.scanProgress += dt * 78;
      if (Math.random() < dt * 3) audio.scan();
      if (state.ship.scanProgress >= 100) {
        completeScan(state, target);
        state.ship.scanProgress = 0;
        state.ship.scanTarget = null;
        updateContracts(state);
      }
    } else {
      state.ship.scanProgress = Math.max(0, state.ship.scanProgress - dt * 40);
    }
  } else {
    state.ship.scanTarget = null;
    state.ship.scanProgress = Math.max(0, state.ship.scanProgress - dt * 95);
  }

  ship.trail.unshift({ x: ship.x, y: ship.y });
  if (ship.trail.length > 42) ship.trail.pop();

  if (state.worlds.filter((world) => world.visited).length === 12 && ship.relics >= 3) {
    state.won = true;
  }
}
