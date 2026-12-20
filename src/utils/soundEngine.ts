import { GoldFinishSpec } from '../types/misbaha';

let audioCtx: AudioContext | null = null;

function ensureContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Synthesizes an authentic metallic/tactile bead clink tailored to the selected gold finish.
 */
export function playBeadClick(finish: GoldFinishSpec, isDivider = false): void {
  const ctx = ensureContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const pitchJitter = 0.96 + Math.random() * 0.08;
  const baseFreq = finish.soundBaseFreq * pitchJitter * (isDivider ? 1.18 : 1);
  const overtoneFreq = finish.soundOvertone * pitchJitter * (isDivider ? 1.15 : 1);
  const decay = finish.soundDecay * (isDivider ? 1.35 : 1);

  // Primary metallic body tone
  const osc1 = ctx.createOscillator();
  const gain1 = ctx.createGain();
  osc1.type = finish.isMatte ? 'triangle' : 'sine';
  osc1.frequency.setValueAtTime(baseFreq, now);
  osc1.frequency.exponentialRampToValueAtTime(baseFreq * 0.88, now + decay);

  gain1.gain.setValueAtTime(0.0001, now);
  gain1.gain.linearRampToValueAtTime(isDivider ? 0.12 : 0.085, now + 0.003);
  gain1.gain.exponentialRampToValueAtTime(0.0001, now + decay);

  osc1.connect(gain1);
  gain1.connect(ctx.destination);
  osc1.start(now);
  osc1.stop(now + decay + 0.02);

  // Delicate high overtone shimmer
  const osc2 = ctx.createOscillator();
  const gain2 = ctx.createGain();
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(overtoneFreq, now);
  osc2.frequency.exponentialRampToValueAtTime(overtoneFreq * 0.94, now + decay * 0.72);

  gain2.gain.setValueAtTime(0.0001, now);
  gain2.gain.linearRampToValueAtTime(finish.isFiligree ? 0.055 : 0.032, now + 0.002);
  gain2.gain.exponentialRampToValueAtTime(0.0001, now + decay * 0.72);

  osc2.connect(gain2);
  gain2.connect(ctx.destination);
  osc2.start(now);
  osc2.stop(now + decay + 0.02);

  // Crisp short filtered contact noise transient
  const bufferSize = Math.floor(ctx.sampleRate * 0.022);
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const output = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
  }

  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(finish.isMatte ? 1900 : 3200, now);
  filter.Q.setValueAtTime(finish.isFiligree ? 3.5 : 2.1, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(finish.soundNoiseGain, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);
}

/**
 * Plays a gentle warm golden chime when completing a full round of tasbih.
 */
export function playRoundCompleteChime(): void {
  const ctx = ensureContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [587.33, 880, 1174.66]; // D5 - A5 - D6 serene fifth/octave chime

  notes.forEach((freq, idx) => {
    const start = now + idx * 0.07;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.065 / (idx + 1), start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.85);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.9);
  });
}
