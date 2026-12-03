"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { z } from "zod";

import TrackCard from "@/components/music/track-card";
import SongSearch from "@/components/music/song-search";
import { EASE_EXPO } from "@/lib/animations";
import { pickedAgo } from "@/lib/music/picked-ago";
import { parseStoredPick, type StoredPick } from "@/lib/music/schemas";

type SlotState =
  | { kind: "loading" }
  | { kind: "empty" }
  | { kind: "picked"; pick: StoredPick }
  | { kind: "error" };

const PickResponseSchema = z.object({ pick: z.unknown() });

async function fetchSlot(signal: AbortSignal): Promise<SlotState> {
  try {
    const response = await fetch("/api/music/pick", { signal, cache: "no-store" });
    if (!response.ok) return { kind: "error" };

    const body = PickResponseSchema.safeParse(await response.json());
    if (!body.success) return { kind: "error" };

    const pick = parseStoredPick(body.data.pick);
    return pick ? { kind: "picked", pick } : { kind: "empty" };
  } catch {
    return { kind: "error" };
  }
}

function Slot({ slot }: { slot: SlotState }) {
  switch (slot.kind) {
    case "loading":
      return (
        <div aria-hidden className="h-[54px] w-64 rounded-full bg-muted" />
      );
    case "empty":
      return (
        <p className="text-sm text-muted-foreground">
          No visitor pick yet. Pick one below.
        </p>
      );
    case "error":
      return (
        <p className="text-sm text-muted-foreground">
          The visitor pick is unavailable right now.
        </p>
      );
    case "picked": {
      const { pick } = slot;
      const ago = pickedAgo({ pickedAt: pick.pickedAt, now: new Date() });
      return (
        <motion.div
          key={pick.pickedAt}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE_EXPO }}
        >
          <TrackCard track={pick.track} />
          <p className="mt-2 pl-1 text-xs text-muted-foreground">
            Picked by {pick.name ?? "a visitor"}, {ago}
          </p>
        </motion.div>
      );
    }
    default: {
      const _exhaustive: never = slot;
      return _exhaustive;
    }
  }
}

export default function VisitorPick() {
  const [slot, setSlot] = useState<SlotState>({ kind: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    fetchSlot(controller.signal).then((next) => {
      if (!controller.signal.aborted) setSlot(next);
    });
    return () => controller.abort();
  }, []);

  return (
    <div className="mt-14">
      <h3 className="mb-6 text-base font-semibold text-foreground">
        Visitor&apos;s pick
      </h3>
      <Slot slot={slot} />
      <SongSearch onPicked={(pick) => setSlot({ kind: "picked", pick })} />
    </div>
  );
}
