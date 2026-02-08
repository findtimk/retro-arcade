/**
 * Retro sound effects synthesizer using Web Audio API.
 * No audio files needed — everything is generated.
 */
let audioCtx = null;
let muted = false;

function getCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

export function unlockAudio() {
  const ctx = getCtx();
  if (ctx.state === 'suspended') {
    ctx.resume();
  }
}

function playTone(freq, duration, type = 'square', volume = 0.15) {
  if (muted) return;
  const ctx = getCtx();
  if (ctx.state === 'suspended') return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.value = volume;
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + duration);
}

function playNoise(duration, volume = 0.1) {
  if (muted) return;
  const ctx = getCtx();
  if (ctx.state === 'suspended') return;

  const bufferSize = ctx.sampleRate * duration;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const gain = ctx.createGain();
  gain.gain.value = volume;
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  source.connect(gain);
  gain.connect(ctx.destination);
  source.start(ctx.currentTime);
}

function playSweep(startFreq, endFreq, duration, type = 'square', volume = 0.12) {
  if (muted) return;
  const ctx = getCtx();
  if (ctx.state === 'suspended') return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = startFreq;
  osc.frequency.linearRampToValueAtTime(endFreq, ctx.currentTime + duration);
  gain.gain.value = volume;
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + duration);
}

export const sfx = {
  menuSelect: () => playSweep(400, 800, 0.1),
  menuMove: () => playTone(300, 0.05),
  shoot: () => playSweep(800, 200, 0.12),
  explode: () => playNoise(0.3, 0.15),
  pickup: () => playSweep(400, 1200, 0.15),
  hit: () => playNoise(0.1, 0.12),
  die: () => playSweep(600, 100, 0.4, 'sawtooth'),
  lineClear: () => playSweep(300, 900, 0.2),
  drop: () => playTone(150, 0.08),
  move: () => playTone(200, 0.03),
  rotate: () => playTone(400, 0.05),
  levelUp: () => {
    playSweep(400, 800, 0.1);
    setTimeout(() => playSweep(600, 1200, 0.15), 120);
  },
  gameOver: () => {
    playSweep(500, 100, 0.5, 'sawtooth', 0.15);
    setTimeout(() => playSweep(400, 80, 0.5, 'sawtooth', 0.12), 300);
  },
  jump: () => playSweep(200, 600, 0.15),
  punch: () => playNoise(0.06, 0.15),
  kick: () => playNoise(0.08, 0.18),
};

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
