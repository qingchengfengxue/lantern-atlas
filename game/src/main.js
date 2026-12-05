// Lantern Atlas — boot, frame loop and the few global keys.

import { audio } from './audio.js';
import { buyUpgrade, showMessage } from './economy.js';
import { drawHud } from './hud.js';
import { createInput } from './input.js';
import { drawSpace } from './render-space.js';
import { drawSurface } from './render-surface.js';
import { applyShot } from './shots.js';
import { updateShip } from './ship.js';
import { createState } from './state.js';
import { updateRover } from './surface.js';

const canvas = document.getElementById('screen');
const ctx = canvas.getContext('2d', { alpha: false });
const input = createInput(canvas);
const state = createState();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

if (shot) applyShot(state, shot);

function render() {
  if (state.mode === 'surface') drawSurface(ctx, state, canvas.width, canvas.height);
  else drawSpace(ctx, state, canvas.width, canvas.height);
  drawHud(ctx, state, canvas.width, canvas.height);
}

function handleGlobalKeys() {
  if (input.tapped('m')) {
    state.muted = audio.toggle();
    showMessage(state, 'hint', state.muted ? 'Sound off.' : 'Sound on.', 1.4);
  }
  if (input.tapped('p')) {
    state.paused = !state.paused;
    showMessage(state, 'hint', state.paused ? 'Survey paused.' : 'Survey resumed.', 1.4);
  }
  if (input.tapped('t')) state.showRefits = !state.showRefits;
  if (state.showRefits) {
    for (let index = 1; index <= 9; index++) {
      if (input.tapped(String(index))) {
        buyUpgrade(state, state.refitList[index - 1].id);
        break;
      }
    }
  }
  if (input.tapped('r') && state.mode === 'surface') {
    state.mode = 'space';
  }
}

let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  handleGlobalKeys();

  if (!shot && !state.paused) {
    state.time += dt;
    state.tide = (state.tide + dt / 900) % 1;
    state.day = Math.min(9, 1 + Math.floor(state.tide * 9));
    if (state.mode === 'surface') updateRover(state, input, dt);
    else updateShip(state, input, dt);
  }

  render();
  input.clearTaps();
  input.endFrame();
  requestAnimationFrame(frame);
}

render();
requestAnimationFrame(frame);
