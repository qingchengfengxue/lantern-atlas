// Synthesised sounds only: WebAudio oscillators, no files and no network.

let context = null;
let muted = false;

function tone(frequency, duration, type, gain) {
  if (muted) return;
  try {
    context ??= new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, context.currentTime);
    envelope.gain.setValueAtTime(gain, context.currentTime);
    envelope.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
    oscillator.connect(envelope).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + duration);
  } catch {
    muted = true;
  }
}

export const audio = {
  toggle() { muted = !muted; return muted; },
  thrust() { tone(96, 0.12, 'sawtooth', 0.018); },
  scan() { tone(520, 0.16, 'sine', 0.035); },
  discover() { tone(660, 0.1, 'sine', 0.04); setTimeout(() => tone(880, 0.18, 'sine', 0.03), 90); },
  land() { tone(180, 0.2, 'triangle', 0.035); },
  sample() { tone(740, 0.08, 'square', 0.02); },
  fold() { tone(220, 0.24, 'sawtooth', 0.022); },
  danger() { tone(130, 0.3, 'square', 0.02); },
  isMuted() { return muted; },
};
