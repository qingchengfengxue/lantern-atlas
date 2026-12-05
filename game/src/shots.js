// Deterministic render states used only to take the four real browser screenshots.

export function applyShot(state, shot) {
  state.time = 42;
  state.tide = 0.42;
  state.day = 3;

  if (shot === 'cover') {
    Object.assign(state.ship, {
      x: 880, y: 610, vx: 46, vy: -18, angle: -0.42,
      wick: 72, wickMax: 100, hull: 88, glow: 148, samples: 5, relics: 1,
      scanProgress: 62, trail: [],
    });
    state.cameraX = 300;
    state.cameraY = 260;
    state.ship.scanTarget = state.worlds.find((world) => world.id === 'thalassa');
    state.waypoint = { x: 720, y: 720 };
    ['emberfall', 'kettle', 'orison', 'thalassa'].forEach((id) => {
      const world = state.worlds.find((item) => item.id === id);
      world.charted = true;
      if (id === 'thalassa') world.visited = true;
      world.sites.forEach((site, index) => { if (index < 2) site.sampled = true; });
    });
    state.anomalies.find((item) => item.id === 'echo-a').scanned = true;
    state.feats = new Set(['first-light', 'three-charts', 'deep-diver', 'gate-passer']);
    state.upgrades = new Set(['lens', 'coil', 'press', 'drone']);
    state.contracts[0].done = true;
    state.contracts[1].progress = 5;
    state.log = [
      { time: '11:42', kind: 'SIGNAL', text: 'Thalassa Deep: storm braided ocean below the scanner.' },
      { time: '11:36', kind: 'SAMPLE', text: 'Drowned Choir: tidal glass secured. +5 glow.' },
      { time: '11:18', kind: 'GATE', text: 'Meridian Gate crossed. The route is open.' },
      { time: '10:54', kind: 'RELIC', text: 'Echo Bloom: an old buoy answers with a name.' },
      { time: '10:22', kind: 'CHART', text: 'Kettle charted — verdant world. +12 glow.' },
      { time: '09:47', kind: 'CONTRACT', text: 'Survey Three fulfilled. +24 glow.' },
    ];
    state.message = 'Thalassa ahead — hold SPACE to finish the sweep.';
    state.messageKind = 'hint';
    state.messageUntil = 999;
    return;
  }

  if (shot === 'surface') {
    const world = state.worlds.find((item) => item.id === 'glasswake');
    world.charted = true;
    world.visited = true;
    world.scanned = true;
    world.sites[0].sampled = true;
    world.sites[1].scanned = true;
    state.mode = 'surface';
    state.ship.x = world.x + world.r + 70;
    state.ship.y = world.y;
    state.rover = { x: 760, vx: 0, facing: 1, samples: 2, target: 1, worldId: 'glasswake' };
    Object.assign(state.ship, { wick: 64, hull: 92, glow: 176, samples: 7, relics: 1 });
    state.feats = new Set(['first-light', 'three-charts', 'sample-six', 'deep-diver']);
    state.upgrades = new Set(['lens', 'press', 'drone']);
    state.log = [
      { time: '12:31', kind: 'SAMPLE', text: 'Sunwell: mirror sand secured. +5 glow.' },
      { time: '12:19', kind: 'LAND', text: 'Rover down on Glasswake. Mirror sand in the regolith.' },
      { time: '12:02', kind: 'SURVEY', text: 'Nine Mile Pan: MIRROR SAND signature confirmed.' },
      { time: '11:44', kind: 'CHART', text: 'Glasswake charted — desert of mirrors. +12 glow.' },
      { time: '11:20', kind: 'CONTRACT', text: 'Glass Ledger 5/6 — one sample remains.' },
    ];
    state.message = 'Drive to Sunwell, press E, then F to lift off.';
    state.messageKind = 'hint';
    state.messageUntil = 999;
    return;
  }

  if (shot === 'late') {
    Object.assign(state.ship, {
      x: 2380, y: 820, vx: 20, vy: -8, angle: -0.2,
      wick: 118, wickMax: 140, hull: 96, glow: 312, samples: 18, relics: 3,
      scanProgress: 0,
    });
    state.cameraX = 1750;
    state.cameraY = 250;
    state.day = 8;
    state.tide = 0.78;
    state.worlds.forEach((world, index) => {
      world.charted = index < 11;
      world.visited = index < 11;
      world.sites.forEach((site, siteIndex) => { if (siteIndex < 2) site.sampled = true; });
    });
    state.anomalies.forEach((anomaly) => { anomaly.scanned = true; });
    state.upgrades = new Set(state.refitList.map((refit) => refit.id));
    state.feats = new Set(['first-light', 'three-charts', 'deep-diver', 'storm-runner', 'sample-six', 'relic-bearer', 'full-circle', 'merchant', 'gate-passer', 'veil-walker']);
    state.contracts.forEach((contract) => { contract.done = true; contract.progress = 6; });
    state.log = [
      { time: '19:48', kind: 'RELIC', text: 'Keeper Vault opened. 3/3 relics aboard.' },
      { time: '19:22', kind: 'FEAT', text: 'VEIL WALKER earned — chart every Glass Veil world.' },
      { time: '18:57', kind: 'REFIT', text: 'Beacon Map fitted — draw all hidden sites.' },
      { time: '18:31', kind: 'CHART', text: 'Quiet Meridian charted — ringed giant. +12 glow.' },
      { time: '17:59', kind: 'CONTRACT', text: 'Home Delivery fulfilled. +36 glow.' },
      { time: '17:20', kind: 'SIGNAL', text: 'The Eye: storm silk can be gathered.' },
    ];
    state.waypoint = { x: 2050, y: 1170 };
    state.message = 'All three relics aboard. Set course for Nightjar’s Rest.';
    state.messageKind = 'relic';
    state.messageUntil = 999;
    return;
  }

  if (shot === 'storm') {
    Object.assign(state.ship, {
      x: 960, y: 640, vx: 92, vy: 44, angle: 0.44,
      wick: 28, wickMax: 100, hull: 62, glow: 92, samples: 4, relics: 0,
      scanProgress: 48,
    });
    state.cameraX = 420;
    state.cameraY = 330;
    state.ship.scanTarget = state.anomalies.find((item) => item.id === 'squall-a');
    state.waypoint = { x: 1230, y: 300 };
    ['emberfall', 'kettle', 'orison', 'thalassa', 'glasswake'].forEach((id) => {
      const world = state.worlds.find((item) => item.id === id);
      world.charted = true;
    });
    state.feats = new Set(['first-light', 'three-charts', 'gate-passer']);
    state.upgrades = new Set(['lens', 'plating']);
    state.log = [
      { time: '13:12', kind: 'SIGNAL', text: 'ION SQUALL: wick bleed while inside the storm.' },
      { time: '12:58', kind: 'WARN', text: 'Hull 62% — plating holding, but the lamp is dimming.' },
      { time: '12:41', kind: 'CHART', text: 'Glasswake charted — desert of mirrors. +12 glow.' },
      { time: '12:10', kind: 'FOLD', text: 'Fold burn — 6 wick spent.' },
      { time: '11:38', kind: 'CONTRACT', text: 'Storm Witness 1/2 — scan the second squall.' },
    ];
    state.message = 'Ion squall ahead — fold through or drift around?';
    state.messageKind = 'warn';
    state.messageUntil = 999;
  }
}
