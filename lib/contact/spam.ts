export const MIN_FILL_MS = 3000;
const MAX_KEYS = 5000;

export type SpamVerdict =
  | { kind: "ok" }
  | { kind: "bot"; reason: "honeypot" | "too-fast" };

export function checkSpam({
  honeypot,
  startedAt,
  now,
}: {
  honeypot: string;
  startedAt: number;
  now: number;
}): SpamVerdict {
  if (honeypot.trim() !== "") return { kind: "bot", reason: "honeypot" };
  const elapsed = now - startedAt;
  if (elapsed < MIN_FILL_MS) return { kind: "bot", reason: "too-fast" };
  return { kind: "ok" };
}

export function createRateLimiter({
  limit,
  windowMs,
}: {
  limit: number;
  windowMs: number;
}) {
  const hits = new Map<string, number[]>();

  return {
    allow({ key, now }: { key: string; now: number }): boolean {
      if (hits.size > MAX_KEYS) {
        for (const [stored, times] of hits) {
          if (times.every((time) => now - time >= windowMs)) hits.delete(stored);
        }
      }
      const recent = (hits.get(key) ?? []).filter((time) => now - time < windowMs);
      if (recent.length >= limit) {
        hits.set(key, recent);
        return false;
      }
      recent.push(now);
      hits.set(key, recent);
      return true;
    },
  };
}
