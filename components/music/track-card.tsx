"use client";

import Image from "next/image";
import { Pause, Play } from "lucide-react";

import type { Track } from "@/lib/music/schemas";
import { usePreview } from "@/components/music/preview-player";

export default function TrackCard({ track }: { track: Track }) {
  const { playingId, toggle } = usePreview();
  const playing = playingId === track.trackId;

  return (
    <div className="inline-flex max-w-full items-center gap-3 rounded-full border border-border py-1.5 pr-1.5 pl-1.5 transition-colors hover:border-foreground/40">
      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-muted">
        <Image
          src={track.artworkUrl}
          alt=""
          fill
          sizes="40px"
          className="object-cover"
        />
      </div>

      <div className="min-w-0">
        <a
          href={track.trackUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="link-underline block truncate text-sm font-medium text-foreground"
        >
          {track.title}
        </a>
        <p className="truncate text-xs text-muted-foreground">{track.artist}</p>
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
        className="ml-1 shrink-0 rounded-full bg-foreground p-2 text-background transition-opacity hover:opacity-80"
      >
        {playing ? (
          <Pause aria-hidden className="h-3 w-3" />
        ) : (
          <Play aria-hidden className="h-3 w-3" />
        )}
      </button>
    </div>
  );
}
