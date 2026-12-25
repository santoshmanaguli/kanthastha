export type Progress = { step: number; dueAt: number };

const DAY = 24 * 60 * 60 * 1000;
const GAPS = [1, 2, 4, 7, 14, 30]; // days until the next revision

/** A clean recitation without help widens the gap. Anything else brings the verse back tomorrow. */
export function next(previous: Progress | undefined, clean: boolean, now: number): Progress {
  if (!clean) return { step: 0, dueAt: now + GAPS[0] * DAY };
  // Reciting again before the verse is due is practice, not proof of memory.
  if (previous && now < previous.dueAt) return previous;
  const step = previous ? Math.min(previous.step + 1, GAPS.length - 1) : 0;
  return { step, dueAt: now + GAPS[step] * DAY };
}

export function dueLabel(progress: Progress | undefined, now: number): string {
  if (!progress) return "New";
  const days = Math.ceil((progress.dueAt - now) / DAY);
  if (days <= 0) return "Revise today";
  return days === 1 ? "Revise tomorrow" : `Revise in ${days} days`;
}
