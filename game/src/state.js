// The expedition's mutable state and the factory that builds a fresh run.

import { ANOMALIES, CONTRACTS, FEATS, GATE, UPGRADES, WORLDS } from './config.js';
import { randomAt } from './rng.js';

export function createState(seed = 20261204) {
  const worlds = WORLDS.map((world, index) => ({
    ...world,
    index,
    charted: false,
    scanned: false,
    visited: false,
    sites: world.sites.map((name, siteIndex) => ({
      name,
      worldId: world.id,
      scanned: false,
      sampled: false,
      x: world.x + Math.cos(siteIndex * 2.1 + index) * (world.r + 26),
      y: world.y + Math.sin(siteIndex * 2.1 + index) * (world.r + 26),
    })),
  }));

  const anomalies = ANOMALIES.map((anomaly, index) => ({
    ...anomaly,
    scanned: false,
    seed: randomAt(seed, index) * 1000,
  }));

  const ship = {
    x: 350,
    y: 900,
    vx: 0,
    vy: 0,
    angle: -0.35,
    wick: 86,
    wickMax: 100,
    hull: 100,
    glow: 18,
    samples: 0,
    relics: 0,
    scanProgress: 0,
    scanTarget: null,
    foldCooldown: 0,
    landed: null,
    trail: [],
  };

  return {
    seed,
    mode: 'space',
    time: 0,
    day: 1,
    tide: 0.22,
    ship,
    worlds,
    anomalies,
    gate: { ...GATE, passed: false, open: true },
    waypoint: null,
    feats: new Set(),
    upgrades: new Set(),
    contracts: CONTRACTS.map((contract) => ({ ...contract, progress: 0, done: false })),
    refitList: UPGRADES,
    featList: FEATS,
    log: [
      { time: '06:00', kind: 'LAUNCH', text: 'Nightjar clears the quay. Twelve worlds wait in the dark.' },
      { time: '06:04', kind: 'CONTRACT', text: 'Survey Three accepted: chart 3 worlds before day 6.' },
    ],
    message: 'Set a course. Hold SPACE to sweep the lantern.',
    messageKind: 'hint',
    messageUntil: 6,
    rover: { x: 0, vx: 0, facing: 1, samples: 0, target: 0 },
    scanFlash: 0,
    squallTime: 0,
    paused: false,
    muted: false,
    won: false,
  };
}

export function clockLabel(state) {
  const hour = Math.floor(6 + (state.tide * 18));
  const minute = Math.floor(((6 + state.tide * 18) % 1) * 60);
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}
