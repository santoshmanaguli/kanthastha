// Saaras accepts at most 30 seconds per request, and a sung verse is often longer.
export const SAMPLE_RATE = 16_000;
const SHORTEST = 15 * SAMPLE_RATE;
const LONGEST = 27 * SAMPLE_RATE;
const WINDOW = 0.3 * SAMPLE_RATE;

/** Cut a recording into parts short enough for Saaras, at the quietest moments. */
export function split(samples: Float32Array): Float32Array[] {
  const parts: Float32Array[] = [];
  let start = 0;
  while (samples.length - start > LONGEST) {
    const cut = quietest(samples, start + SHORTEST, start + LONGEST);
    parts.push(samples.subarray(start, cut));
    start = cut;
  }
  parts.push(samples.subarray(start));
  return parts;
}

/** Middle of the quietest 0.3 seconds between two positions. */
function quietest(samples: Float32Array, from: number, to: number): number {
  let energy = 0;
  for (let i = from; i < from + WINDOW; i++) energy += samples[i] ** 2;
  let best = energy;
  let at = from;
  for (let i = from + 1; i + WINDOW <= to; i++) {
    energy += samples[i + WINDOW - 1] ** 2 - samples[i - 1] ** 2;
    if (energy < best) {
      best = energy;
      at = i;
    }
  }
  return at + WINDOW / 2;
}

/** 16-bit mono WAV. */
export function toWav(samples: Float32Array): Blob {
  const view = new DataView(new ArrayBuffer(44 + samples.length * 2));
  const text = (at: number, s: string) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  text(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, samples.length * 2, true);
  samples.forEach((s, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 0x7fff, true));
  return new Blob([view], { type: "audio/wav" });
}

/** Cut mono samples at SAMPLE_RATE into WAV parts ready to send. */
export const toParts = (samples: Float32Array): Blob[] => split(samples).map(toWav);

type Decoded = { numberOfChannels: number; length: number; getChannelData(channel: number): Float32Array };

/** Mix to one channel and cut into WAV parts ready to send. */
export function prepare(audio: Decoded): Blob[] {
  const mono = new Float32Array(audio.length);
  for (let c = 0; c < audio.numberOfChannels; c++) {
    audio.getChannelData(c).forEach((s, i) => (mono[i] += s / audio.numberOfChannels));
  }
  return toParts(mono);
}
