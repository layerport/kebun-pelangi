// sound.js — tiny synthesized sounds via WebAudio, no audio files at all.
// Every effect is a short oscillator blip; music is a gentle pentatonic loop.
let ctx = null;
let muted = false;
let musicTimer = null;
let musicStep = 0;

// Pentatonic garden melody (C major pentatonic, calm and bright).
const MELODY = [523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33];

export function isMuted() { return muted; }

export function toggleMute() {
  muted = !muted;
  if (muted) stopMusic();
  else startMusic();
  return muted;
}

function audio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function blip(freq, dur, type, vol, when = 0) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function playPlant() { blip(392, 0.18, 'triangle', 0.18); blip(523.25, 0.22, 'triangle', 0.14, 0.07); }
export function playWater() { blip(880, 0.12, 'sine', 0.12); blip(659.25, 0.14, 'sine', 0.1, 0.08); blip(523.25, 0.2, 'sine', 0.1, 0.16); }
export function playHarvest() { blip(523.25, 0.12, 'triangle', 0.16); blip(659.25, 0.12, 'triangle', 0.16, 0.08); blip(783.99, 0.25, 'triangle', 0.18, 0.16); }
export function playCoin() { blip(987.77, 0.1, 'square', 0.07); blip(1318.5, 0.28, 'square', 0.07, 0.09); }
export function playError() { blip(196, 0.2, 'sawtooth', 0.08); }
export function playDay() { blip(329.63, 0.2, 'sine', 0.12); blip(392, 0.2, 'sine', 0.12, 0.12); blip(493.88, 0.35, 'sine', 0.12, 0.24); }
export function playWin() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => blip(f, 0.3, 'triangle', 0.16, i * 0.12)); }

export function startMusic() {
  if (muted || musicTimer) return;
  musicTimer = setInterval(() => {
    const note = MELODY[musicStep % MELODY.length];
    musicStep++;
    blip(note, 0.5, 'sine', 0.045);
  }, 620);
}

export function stopMusic() {
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
}
