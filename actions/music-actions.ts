"use server";

import { headers } from "next/headers";

import { clientKey } from "@/lib/music/client-key";
import { lookupTracks } from "@/lib/music/itunes";
import { runPick } from "@/lib/music/run-pick";
import {
  PickInputSchema,
  PickNameSchema,
  type PickResult,
} from "@/lib/music/schemas";
import { isStoreConfigured, limitPick, writePick } from "@/lib/music/store";

export async function pickSong(input: unknown): Promise<PickResult> {
  const parsed = PickInputSchema.safeParse(input);
  if (!parsed.success) return { kind: "invalid" };

  const name = PickNameSchema.safeParse(parsed.data.name);
  if (!name.success) return { kind: "invalid-name" };

  if (!isStoreConfigured()) return { kind: "unavailable" };

  const requestHeaders = await headers();
  const key = clientKey({
    forwardedFor: requestHeaders.get("x-forwarded-for"),
    realIp: requestHeaders.get("x-real-ip"),
  });

  try {
    return await runPick({
      trackId: parsed.data.trackId,
      name: name.data,
      lookup: (trackId) => lookupTracks([trackId]),
      limit: () => limitPick(key),
      write: writePick,
      now: () => new Date(),
    });
  } catch {
    return { kind: "unavailable" };
  }
}
