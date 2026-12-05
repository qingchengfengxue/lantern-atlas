// Rover mode: a landing, three named采样 sites, a terrain read-out and a way home.

import { audio } from './audio.js';
import { grantFeat, pushLog, showMessage, updateContracts } from './economy.js';
import { clamp } from './rng.js';

export function enterSurface(state, world) {
  state.mode = 'surface';
  world.visited = true;
  state.rover = { x: 150, vx: 0, facing: 1, samples: 0, target: 0, worldId: world.id };
  if (world.id === 'lanternsend' && state.upgrades.has('key') && state.ship.relics < 1) {
    // The vault is only opened by exploring the far site below.
  }
}

export function surfaceHeight(world, x) {
  const phase = world.index * 1.37;
  return 520
    + Math.sin(x * 0.011 + phase) * 26
    + Math.sin(x * 0.027 + phase * 2) * 13
    + Math.cos(x * 0.004 + phase) * 18;
}

export function surfaceSites(world) {
  return world.sites.map((site, index) => ({
    ...site,
    x: 280 + index * 330,
    y: surfaceHeight(world, 280 + index * 330),
    sampled: site.sampled,
  }));
}

export function returnToShip(state) {
  state.mode = 'space';
  const world = state.worlds.find((item) => item.id === state.rover.worldId);
  if (world) {
    state.ship.x = world.x + world.r + 70;
    state.ship.y = world.y;
    state.ship.vx = 0;
    state.ship.vy = 0;
  }
  showMessage(state, 'hint', 'Back aboard. The chart is richer by one landing.', 3.2);
}

export function updateRover(state, input, dt) {
  const rover = state.rover;
  const world = state.worlds.find((item) => item.id === rover.worldId);
  if (!world) return;

  let drive = 0;
  if (input.held('a')) drive -= 1;
  if (input.held('d')) drive += 1;
  rover.vx += drive * 420 * dt;
  rover.vx *= Math.pow(0.90, dt * 60);
  rover.x = clamp(rover.x + rover.vx * dt, 70, 1130);
  if (drive !== 0) rover.facing = drive;

  if (input.tapped(' ')) {
    audio.scan();
    const sites = surfaceSites(world);
    const near = sites.find((site) => Math.abs(site.x - rover.x) < 90);
    if (near) {
      pushLog(state, 'SURVEY', `${near.name}: ${world.yield.toUpperCase()} signature confirmed.`);
      showMessage(state, 'good', `SURVEYED · ${near.name}`);
      grantFeat(state, 'first-light');
    } else {
      showMessage(state, 'hint', 'Lantern sweep: no named site within 90 m.', 2);
    }
  }

  if (input.tapped('e')) {
    const sites = surfaceSites(world);
    const near = sites.find((site) => Math.abs(site.x - rover.x) < 62);
    if (!near) {
      showMessage(state, 'warn', 'Drive to a named site before sampling.');
    } else if (near.sampled) {
      showMessage(state, 'warn', `${near.name} has already been sampled.`);
    } else {
      const site = world.sites.find((item) => item.name === near.name);
      if (site) {
        site.sampled = true;
        rover.samples += 1;
        state.ship.samples += 1;
        state.ship.glow += state.upgrades.has('press') ? 5 : 3;
        pushLog(state, 'SAMPLE', `${near.name}: ${world.yield} secured. +3 glow.`);
        showMessage(state, 'good', `SAMPLE · ${near.name}`);
        audio.sample();
        if (world.id === 'lanternsend' && near.name === 'Keeper Vault' && state.upgrades.has('key') && state.ship.relics < 1) {
          state.ship.relics = 1;
          pushLog(state, 'RELIC', 'Keeper Vault opens: the First Lantern is recovered.');
          grantFeat(state, 'relic-bearer');
        }
        updateContracts(state);
      }
    }
  }

  if (input.tapped('f')) returnToShip(state);
}
