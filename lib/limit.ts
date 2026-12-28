const HOUR = 60 * 60 * 1000;

/**
 * Allows `perVisitor` calls an hour for each visitor and `total` calls an hour overall.
 * Counts live in memory, so each server instance keeps its own.
 */
export function createLimit(perVisitor: number, total: number) {
  let windowStart = -Infinity;
  let used = 0;
  let visitors = new Map<string, number>();
  return (visitor: string, now: number): boolean => {
    if (now - windowStart >= HOUR) {
      windowStart = now;
      used = 0;
      visitors = new Map();
    }
    const mine = visitors.get(visitor) ?? 0;
    if (mine >= perVisitor || used >= total) return false;
    visitors.set(visitor, mine + 1);
    used++;
    return true;
  };
}

export const reciteLimit = createLimit(30, 120);
export const liveLimit = createLimit(240, 900);
export const translateLimit = createLimit(60, 300);
export const askLimit = createLimit(20, 100);
export const photoLimit = createLimit(10, 40);
export const speakLimit = createLimit(40, 150);

export const visitorOf = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
