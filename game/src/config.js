// Static catalogue for Lantern Atlas. Every world, site, anomaly, refit and feat is named here;
// the rest of the game reads this file and never reaches outside game/.

export const SECTORS = [
  { id: 'inner', name: 'EMBER SHELF', color: '#f5b562', x0: 0, x1: 980 },
  { id: 'veil', name: 'GLASS VEIL', color: '#7fe3d0', x0: 980, x1: 1880 },
  { id: 'outer', name: 'QUIET REACH', color: '#b9a4ff', x0: 1880, x1: 2700 },
];

export const WORLDS = [
  { id: 'emberfall', name: 'EMBERFALL', kind: 'Volcanic hearth', sector: 'inner', x: 300, y: 320, r: 58, hue: 18, band: '#e46b3c', yield: 'cinder ore', sites: ['Ash Tide Vent', 'Basalt Choir', 'Iron Bloom'] },
  { id: 'kettle', name: 'KETTLE', kind: 'Verdant world', sector: 'inner', x: 690, y: 245, r: 46, hue: 142, band: '#67d18a', yield: 'spore glass', sites: ['Green Canton', 'Mirror Marsh', 'Root Archive'] },
  { id: 'orison', name: 'PALE ORISON', kind: 'Ice moon', sector: 'inner', x: 235, y: 760, r: 38, hue: 195, band: '#a9d8f2', yield: 'cold ink', sites: ['Hymn Glacier', 'Still Basin', 'Nine Lamps'] },
  { id: 'thalassa', name: 'THALASSA DEEP', kind: 'Ocean world', sector: 'inner', x: 720, y: 720, r: 64, hue: 205, band: '#4fb8d8', yield: 'tidal glass', sites: ['Storm Braided Sea', 'Drowned Choir', 'Coral Lattice'] },
  { id: 'glasswake', name: 'GLASSWAKE', kind: 'Desert of mirrors', sector: 'veil', x: 1230, y: 300, r: 52, hue: 38, band: '#e9c98a', yield: 'mirror sand', sites: ['Nine Mile Pan', 'Sunwell', 'Broken Caravan'] },
  { id: 'chime', name: 'HOLLOW CHIME', kind: 'Ruined station', sector: 'veil', x: 1600, y: 470, r: 42, hue: 275, band: '#b89cdd', yield: 'choir alloy', sites: ['Silent Gallery', 'Bell Foundry', 'The Long Hush'] },
  { id: 'verdance', name: 'VERDANCE', kind: 'Rainforest', sector: 'veil', x: 1190, y: 900, r: 57, hue: 116, band: '#63c785', yield: 'green resin', sites: ['Canopy Ledger', 'Frog Chorus', 'Vine Observatory'] },
  { id: 'vesper', name: 'IRON VESPER', kind: 'Metal planet', sector: 'veil', x: 1710, y: 1010, r: 49, hue: 12, band: '#c8765a', yield: 'vesper iron', sites: ['Red Anvil', 'Tide Furnace', 'Rust Garden'] },
  { id: 'meridian', name: 'QUIET MERIDIAN', kind: 'Ringed giant', sector: 'outer', x: 2110, y: 350, r: 78, hue: 258, band: '#aa94e8', yield: 'storm silk', sites: ['Upper Sash', 'Low Band', 'The Eye'] },
  { id: 'lanternsend', name: "LANTERN'S END", kind: 'Relic world', sector: 'outer', x: 2460, y: 740, r: 45, hue: 48, band: '#f4d58b', yield: 'old light', sites: ['First Beacon', 'Keeper Vault', 'Unlit Chapel'] },
  { id: 'nightjar', name: "NIGHTJAR'S REST", kind: 'Home dock', sector: 'outer', x: 2050, y: 1170, r: 40, hue: 170, band: '#79d6c2', yield: 'fresh wick', sites: ['Home Quay', 'Chart Room', 'Lantern Works'] },
  { id: 'farshore', name: 'FARSHORE', kind: 'Frontier ice', sector: 'outer', x: 2580, y: 1240, r: 36, hue: 200, band: '#9cc8e4', yield: 'deep slate', sites: ['Last Light', 'Blue Rift', 'Unwritten Shore'] },
];

export const ANOMALIES = [
  { id: 'squall-a', name: 'ION SQUALL', kind: 'hazard', x: 960, y: 640, r: 120, effect: 'Wick bleed in the squall' },
  { id: 'echo-a', name: 'ECHO BLOOM', kind: 'signal', x: 520, y: 490, r: 78, effect: 'Old survey pings repeat here' },
  { id: 'harp', name: 'DUST HARP', kind: 'signal', x: 1360, y: 660, r: 84, effect: 'Dust strings hum with data' },
  { id: 'well', name: 'GRAVITY WELL', kind: 'hazard', x: 1820, y: 730, r: 96, effect: 'Pulled off course near the well' },
  { id: 'veil-squall', name: 'VEIL SQUALL', kind: 'hazard', x: 1480, y: 190, r: 104, effect: 'A second wick storm' },
  { id: 'choir', name: 'SILENT CHOIR', kind: 'signal', x: 880, y: 1130, r: 80, effect: 'A chart hidden in static' },
  { id: 'meridian-eye', name: 'THE EYE', kind: 'signal', x: 2290, y: 300, r: 74, effect: 'Storm silk can be gathered' },
  { id: 'last-static', name: 'LAST STATIC', kind: 'hazard', x: 2390, y: 1030, r: 88, effect: 'The lantern flickers here' },
];

export const GATE = { x: 990, y: 800, r: 66, name: 'MERIDIAN GATE' };

export const UPGRADES = [
  { id: 'lens', name: 'WIDE LENS', cost: 30, desc: 'Scan radius +45' },
  { id: 'coil', name: 'FOLD COIL', cost: 44, desc: 'Fold costs 2 less wick' },
  { id: 'tank', name: 'WICK TANK', cost: 38, desc: 'Wick capacity +40' },
  { id: 'plating', name: 'HULL PLATING', cost: 36, desc: 'Hull damage halved' },
  { id: 'drone', name: 'SURVEY DRONE', cost: 52, desc: 'Auto-scan a second site' },
  { id: 'press', name: 'SAMPLE PRESS', cost: 40, desc: 'Each sample yields +2 glow' },
  { id: 'compass', name: 'TIDE COMPASS', cost: 34, desc: 'Gate opens one day earlier' },
  { id: 'key', name: 'RELIC KEY', cost: 70, desc: 'Open the keeper vault' },
  { id: 'beacon', name: 'BEACON MAP', cost: 48, desc: 'Draw all hidden sites' },
];

export const FEATS = [
  { id: 'first-light', name: 'FIRST LIGHT', desc: 'Scan your first site' },
  { id: 'three-charts', name: 'THREE CHARTS', desc: 'Chart 3 worlds' },
  { id: 'deep-diver', name: 'DEEP DIVER', desc: 'Land on Thalassa Deep' },
  { id: 'storm-runner', name: 'STORM RUNNER', desc: 'Cross a squall with hull above 50' },
  { id: 'sample-six', name: 'SIX SAMPLES', desc: 'Gather 6 samples' },
  { id: 'relic-bearer', name: 'RELIC BEARER', desc: 'Recover a relic' },
  { id: 'full-circle', name: 'FULL CIRCLE', desc: 'Chart all 12 worlds' },
  { id: 'merchant', name: 'MERCHANT', desc: 'Buy 3 refits' },
  { id: 'clean-hull', name: 'CLEAN HULL', desc: 'Finish a day at full hull' },
  { id: 'gate-passer', name: 'GATE PASSER', desc: 'Pass the Meridian Gate' },
  { id: 'veil-walker', name: 'VEIL WALKER', desc: 'Chart every Glass Veil world' },
  { id: 'homebound', name: 'HOMEBOUND', desc: 'Dock at Nightjar’s Rest with 3 relics' },
];

export const CONTRACTS = [
  { id: 'survey-three', name: 'SURVEY THREE', desc: 'Chart 3 worlds before day 6', reward: 24 },
  { id: 'glass-ledger', name: 'GLASS LEDGER', desc: 'Gather 6 samples', reward: 28 },
  { id: 'old-light', name: 'OLD LIGHT', desc: 'Recover 1 relic', reward: 40 },
  { id: 'storm-witness', name: 'STORM WITNESS', desc: 'Scan both squalls', reward: 32 },
  { id: 'quiet-chart', name: 'QUIET CHART', desc: 'Scan 4 hidden sites', reward: 30 },
  { id: 'home-delivery', name: 'HOME DELIVERY', desc: 'Return with 60 data', reward: 36 },
];

export const RESOURCE_TYPES = ['cinder ore', 'spore glass', 'cold ink', 'tidal glass', 'mirror sand', 'choir alloy'];

export const LANTERN_LINES = [
  'The lamp is not a weapon. It is a promise that someone is looking.',
  'Chart what you find. The chart is the only thing that survives the tide.',
  'A fold costs wick. A drift costs daylight. Choose.',
  'Every site has a name before you arrive. You only learn it.',
];
