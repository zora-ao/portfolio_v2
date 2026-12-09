// Synthesized vintage mechanical typewriter audio via Web Audio API (zero external assets).

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextCtor) return null;
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playKeyClick(isSpace = false) {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // 1. Crisp metallic hammer clack (filtered short noise burst)
  const duration = isSpace ? 0.045 : 0.032;
  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const output = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const decay = Math.pow(1 - i / bufferSize, 2.4);
    output[i] = (Math.random() * 2 - 1) * decay;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(
    isSpace ? 950 : 2100 + Math.random() * 550,
    now
  );
  filter.Q.setValueAtTime(1.4, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(isSpace ? 0.24 : 0.19, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);

  // 2. Subtle chassis mechanical thud
  const osc = ctx.createOscillator();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(isSpace ? 130 : 195 + Math.random() * 35, now);
  osc.frequency.exponentialRampToValueAtTime(52, now + 0.045);

  const oscGain = ctx.createGain();
  oscGain.gain.setValueAtTime(isSpace ? 0.14 : 0.08, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

  osc.connect(oscGain);
  oscGain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.05);
}

export function playCarriageBell() {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Classic warm brass typewriter bell (fundamental + bright harmonic)
  const freqs = [2240, 4495];
  freqs.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    const gain = ctx.createGain();
    const peak = idx === 0 ? 0.13 : 0.045;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + (idx === 0 ? 0.65 : 0.28));

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.7);
  });
}
