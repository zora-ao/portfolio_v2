"use client";

import Image from "next/image";
import { Pause, Play } from "lucide-react";

import type { Track } from "@/lib/music/schemas";
import { usePreview } from "@/components/music/preview-player";

export default function TrackCard({ track }: { track: Track }) {
  const { playingId, toggle } = usePreview();
  const playing = playingId === track.trackId;

  return (
    <div className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-border p-1 transition-colors hover:border-foreground/40">
      <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full bg-muted">
        <Image
          src={track.artworkUrl}
          alt=""
          fill
          sizes="32px"
          className="object-cover"
        />
      </div>

      <div className="min-w-0">
        <a
          href={track.trackUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="link-underline block truncate text-[13px] leading-tight font-medium text-foreground"
        >
          {track.title}
        </a>
        <p className="truncate text-[11px] leading-tight text-muted-foreground">{track.artist}</p>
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
        className="group/play ml-1 shrink-0 rounded-full bg-foreground p-1.5 text-background transition-transform motion-reduce:transition-none hover:scale-110 active:scale-95"
      >
        {playing ? (
          <>
            <span aria-hidden className="flex h-3 w-3 items-end justify-center gap-[2px] group-hover/play:hidden">
              {[0, 1, 2].map((bar) => (
                <span
                  key={bar}
                  className="eq-bar h-full w-[2px] rounded-full bg-background"
                  style={{ animationDelay: `${bar * -0.25}s` }}
                />
              ))}
            </span>
            <Pause aria-hidden className="hidden h-3 w-3 group-hover/play:block" />
          </>
        ) : (
          <Play aria-hidden className="h-3 w-3" />
        )}
      </button>
    </div>
  );
}
