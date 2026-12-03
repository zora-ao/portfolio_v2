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
  return { redis, limiter };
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
  ip: string
): Promise<{ kind: "allowed" } | { kind: "limited"; retryAfterSeconds: number }> {
  if (!store) return { kind: "allowed" };

  const { success, reset } = await store.limiter.limit(ip);
  if (success) return { kind: "allowed" };

  return {
    kind: "limited",
    retryAfterSeconds: Math.max(1, Math.ceil((reset - Date.now()) / 1000)),
  };
}
