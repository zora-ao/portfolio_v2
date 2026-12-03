"use server";

import { headers } from "next/headers";

import { lookupTracks } from "@/lib/music/itunes";
import { PickInputSchema, type PickResult } from "@/lib/music/schemas";
import { isStoreConfigured, limitPick, writePick } from "@/lib/music/store";

async function clientIp(): Promise<string> {
  const requestHeaders = await headers();
  const forwarded = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || requestHeaders.get("x-real-ip") || "anonymous";
}

export async function pickSong(input: unknown): Promise<PickResult> {
  const parsed = PickInputSchema.safeParse(input);
  if (!parsed.success) return { kind: "invalid" };
  if (!isStoreConfigured()) return { kind: "unavailable" };

  try {
    const limit = await limitPick(await clientIp());
    if (limit.kind === "limited") {
      return { kind: "rate-limited", retryAfterSeconds: limit.retryAfterSeconds };
    }

    const [track] = (await lookupTracks([parsed.data.trackId])) ?? [];
    if (!track) return { kind: "invalid" };

    const pick = {
      track,
      name: parsed.data.name,
      pickedAt: new Date().toISOString(),
    };
    await writePick(pick);
    return { kind: "picked", pick };
  } catch {
    return { kind: "unavailable" };
  }
}
