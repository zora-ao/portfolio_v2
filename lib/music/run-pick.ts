import type { PickResult, StoredPick, Track } from "./schemas";

type LimitOutcome =
  | { kind: "allowed" }
  | { kind: "limited"; retryAfterSeconds: number };

export async function runPick({
  trackId,
  name,
  lookup,
  limit,
  write,
  now,
}: {
  trackId: number;
  name: string | null;
  lookup: (trackId: number) => Promise<Track[] | null>;
  limit: () => Promise<LimitOutcome>;
  write: (pick: StoredPick) => Promise<void>;
  now: () => Date;
}): Promise<PickResult> {
  const tracks = await lookup(trackId);
  if (!tracks) return { kind: "unavailable" };

  const track = tracks.find((candidate) => candidate.trackId === trackId);
  if (!track) return { kind: "invalid" };

  const allowance = await limit();
  if (allowance.kind === "limited") {
    return { kind: "rate-limited", retryAfterSeconds: allowance.retryAfterSeconds };
  }

  const pick = { track, name, pickedAt: now().toISOString() };
  await write(pick);
  return { kind: "picked", pick };
}
