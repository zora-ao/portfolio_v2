"use client";

import Image from "next/image";
import { Pause, Play } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Track } from "@/lib/music/schemas";
import { usePreview } from "@/components/music/preview-player";

const ART = {
  lg: { box: "w-full aspect-square", sizes: "(min-width: 640px) 200px, 100vw" },
  sm: { box: "h-16 w-16 shrink-0", sizes: "64px" },
} as const;

export default function TrackCard({
  track,
  size,
  children,
}: {
  track: Track;
  size: "lg" | "sm";
  children?: React.ReactNode;
}) {
  const { playingId, toggle } = usePreview();
  const playing = playingId === track.trackId;

  return (
    <div className={cn("flex gap-4", size === "lg" && "flex-col")}>
      <div
        className={cn(
          "relative overflow-hidden rounded-lg bg-muted",
          ART[size].box
        )}
      >
        <Image
          src={track.artworkUrl}
          alt=""
          fill
          sizes={ART[size].sizes}
          className="object-cover"
        />
      </div>

      <div className="flex min-w-0 flex-1 items-start justify-between gap-3">
        <div className="min-w-0">
          <a
            href={track.trackUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline block truncate pb-0.5 font-medium text-foreground"
          >
            {track.title}
          </a>
          <p className="truncate text-sm text-muted-foreground">
            {track.artist}
          </p>
          {children}
        </div>

        <button
          type="button"
          onClick={() => toggle(track)}
          aria-pressed={playing}
          aria-label={
            playing
              ? `Pause preview of ${track.title}`
              : `Play preview of ${track.title} by ${track.artist}`
          }
          className="shrink-0 rounded-full border border-border p-2 text-foreground transition-colors hover:border-foreground"
        >
          {playing ? (
            <Pause aria-hidden className="h-3.5 w-3.5" />
          ) : (
            <Play aria-hidden className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
    </div>
  );
}
