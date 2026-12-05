// Discoveries, feats, refits and contracts: the rules that turn exploration into progress.

import { clockLabel } from './state.js';

export function pushLog(state, kind, text) {
  state.log.unshift({ time: clockLabel(state), kind, text });
  if (state.log.length > 9) state.log.pop();
}

export function showMessage(state, kind, text, seconds = 3.2) {
  state.message = text;
  state.messageKind = kind;
  state.messageUntil = state.time + seconds;
}

export function grantFeat(state, id) {
  if (state.feats.has(id)) return false;
  const feat = state.featList.find((item) => item.id === id);
  if (!feat) return false;
  state.feats.add(id);
  pushLog(state, 'FEAT', `${feat.name} earned — ${feat.desc}.`);
  showMessage(state, 'feat', `FEAT · ${feat.name}`, 3.8);
  return true;
}

export function hasUpgrade(state, id) {
  return state.upgrades.has(id);
}

export function buyUpgrade(state, id) {
  const refit = state.refitList.find((item) => item.id === id);
  if (!refit || state.upgrades.has(id)) return false;
  if (state.ship.glow < refit.cost) {
    showMessage(state, 'warn', `Need ${refit.cost - state.ship.glow} more glow for ${refit.name}.`);
    return false;
  }
  state.ship.glow -= refit.cost;
  state.upgrades.add(id);
  if (id === 'tank') { state.ship.wickMax += 40; state.ship.wick += 40; }
  pushLog(state, 'REFIT', `${refit.name} fitted — ${refit.desc}.`);
  showMessage(state, 'good', `REFIT · ${refit.name}`);
  if (state.upgrades.size >= 3) grantFeat(state, 'merchant');
  return true;
}

export function chartWorld(state, world) {
  if (world.charted) return false;
  world.charted = true;
  state.ship.glow += 12;
  pushLog(state, 'CHART', `${world.name} charted — ${world.kind.trim()}. +12 glow.`);
  showMessage(state, 'good', `CHARTED · ${world.name}`);
  const charted = state.worlds.filter((item) => item.charted).length;
  if (charted >= 3) grantFeat(state, 'three-charts');
  if (charted >= 12) grantFeat(state, 'full-circle');
  if (state.worlds.filter((item) => item.charted && item.sector === 'veil').length >= 4) grantFeat(state, 'veil-walker');
  return true;
}

export function sampleSite(state, site) {
  if (site.sampled) return false;
  site.sampled = true;
  const bonus = hasUpgrade(state, 'press') ? 5 : 3;
  state.ship.samples += 1;
  state.ship.glow += bonus;
  pushLog(state, 'SAMPLE', `${site.name}: ${site.worldId} sample secured. +${bonus} glow.`);
  showMessage(state, 'good', `SAMPLE · ${site.name}`);
  if (state.ship.samples >= 6) grantFeat(state, 'sample-six');
  return true;
}

export function recoverRelic(state, name) {
  state.ship.relics += 1;
  state.ship.glow += 20;
  pushLog(state, 'RELIC', `${name} recovered. ${state.ship.relics}/3 relics aboard.`);
  showMessage(state, 'relic', `RELIC · ${name}`);
  grantFeat(state, 'relic-bearer');
}

export function updateContracts(state) {
  const charted = state.worlds.filter((world) => world.charted).length;
  const samples = state.ship.samples;
  const relics = state.ship.relics;
  const squalls = state.anomalies.filter((item) => item.kind === 'hazard' && item.scanned).length;
  const hidden = state.anomalies.filter((item) => item.kind === 'signal' && item.scanned).length;
  const progress = {
    'survey-three': Math.min(charted, 3),
    'glass-ledger': Math.min(samples, 6),
    'old-light': Math.min(relics, 1),
    'storm-witness': Math.min(squalls, 2),
    'quiet-chart': Math.min(hidden, 4),
    'home-delivery': Math.min(state.ship.glow, 60),
  };
  for (const contract of state.contracts) {
    contract.progress = progress[contract.id] ?? 0;
    const target = contract.id === 'survey-three' ? 3 : contract.id === 'glass-ledger' ? 6 : contract.id === 'home-delivery' ? 60 : contract.id === 'quiet-chart' ? 4 : contract.id === 'storm-witness' ? 2 : 1;
    if (!contract.done && contract.progress >= target) {
      contract.done = true;
      state.ship.glow += contract.reward;
      pushLog(state, 'CONTRACT', `${contract.name} fulfilled. +${contract.reward} glow.`);
      showMessage(state, 'good', `CONTRACT · ${contract.name} +${contract.reward}`);
    }
  }
}
