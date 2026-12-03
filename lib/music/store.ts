import "server-only";

import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

import { parseStoredPick, type StoredPick } from "@/lib/music/schemas";

const PICK_KEY = "music:visitor-pick";

function createStore() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  const redis = new Redis({ url, token, automaticDeserialization: false });
  const limiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(1, "5 m"),
    prefix: "music:pick",
  });
  const siteLimiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, "5 m"),
    prefix: "music:pick:site",
  });
  return { redis, limiter, siteLimiter };
}

const store = createStore();

export function isStoreConfigured(): boolean {
  return store !== null;
}

export async function readPick(): Promise<StoredPick | null> {
  if (!store) return null;
  return parseStoredPick(await store.redis.get<string>(PICK_KEY));
}

export async function writePick(pick: StoredPick): Promise<void> {
  if (!store) throw new Error("Music store is not configured");
  await store.redis.set(PICK_KEY, JSON.stringify(pick));
}

export async function limitPick(
  key: string
): Promise<{ kind: "allowed" } | { kind: "limited"; retryAfterSeconds: number }> {
  if (!store) return { kind: "allowed" };

  for (const check of [
    () => store.limiter.limit(key),
    () => store.siteLimiter.limit("site"),
  ]) {
    const { success, reset } = await check();
    if (!success) {
      return {
        kind: "limited",
        retryAfterSeconds: Math.max(1, Math.ceil((reset - Date.now()) / 1000)),
      };
    }
  }

  return { kind: "allowed" };
}
