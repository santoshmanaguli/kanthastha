/** Loudness of a block of samples, from 0 (silence) to 1. */
export function loudness(samples: Float32Array): number {
  let sum = 0;
  for (const s of samples) sum += s * s;
  return Math.sqrt(sum / (samples.length || 1));
}

export type LevelState = "silent" | "quiet" | "good" | "loud";

export const SILENCE = 0.002;

export function levelState(level: number): LevelState {
  if (level < SILENCE) return "silent";
  if (level < 0.012) return "quiet";
  return level > 0.5 ? "loud" : "good";
}

/** Position on the meter, 0 to 100. Hearing is logarithmic, so the scale is in decibels. */
export function meterPercent(level: number): number {
  const decibels = 20 * Math.log10(Math.max(level, 1e-6));
  return Math.round(Math.min(100, Math.max(0, ((decibels + 60) / 54) * 100)));
}
