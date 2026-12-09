"use client";

import Image from "next/image";
import { useId, useState } from "react";
import {
  ArrowUpRight,
  Pause,
  Play,
  SkipBack,
  SkipForward,
} from "lucide-react";

import type { Track } from "@/lib/music/schemas";
import { usePreview } from "@/components/music/preview-player";

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const whole = Math.floor(seconds);
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function trimArcLabel(text: string, maxChars: number): string {
  const clean = text.trim();
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, maxChars - 1).trimEnd()}…`;
}

function GramophoneIllustration({
  isPlaying,
  isEngaged,
  crankAngle,
}: {
  isPlaying: boolean;
  isEngaged: boolean;
  crankAngle: number;
}) {
  const uid = useId().replace(/:/g, "");
  const hatchLightId = `${uid}-gram-light`;
  const hatchDenseId = `${uid}-gram-dense`;

  return (
    <svg
      viewBox="0 0 280 258"
      role="img"
      aria-label="Black and white pen and ink illustration of a vintage gramophone"
      className="mx-auto h-auto w-full max-w-[248px] select-none text-foreground"
    >
      <defs>
        <pattern
          id={hatchLightId}
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(42)"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="6"
            stroke="currentColor"
            strokeWidth="0.95"
            strokeOpacity="0.18"
          />
        </pattern>
        <pattern
          id={hatchDenseId}
          width="4.5"
          height="4.5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-40)"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="4.5"
            stroke="currentColor"
            strokeWidth="0.95"
            strokeOpacity="0.26"
          />
          <line
            x1="0"
            y1="0"
            x2="4.5"
            y2="0"
            stroke="currentColor"
            strokeWidth="0.65"
            strokeOpacity="0.11"
          />
        </pattern>
      </defs>

      {/* Soft pen-hatched ground shadow */}
      <ellipse
        cx="138"
        cy="244"
        rx="108"
        ry="7.5"
        fill={`url(#${hatchLightId})`}
      />

      {/* Acoustic sound waves radiating from the horn bell when playing */}
      <g aria-hidden="true">
        <path
          d="M36 52 Q26 68 33 88"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          className="gramophone-wave"
          data-playing={isPlaying}
        />
        <path
          d="M24 44 Q11 67 21 96"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
          className="gramophone-wave"
          data-playing={isPlaying}
          style={{ animationDelay: "0.55s" }}
        />
        <path
          d="M14 37 Q0 67 11 104"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinecap="round"
          className="gramophone-wave"
          data-playing={isPlaying}
          style={{ animationDelay: "1.1s" }}
        />
      </g>

      {/* Curved rear goose-neck horn support bracket */}
      <path
        d="M198 174 L198 148 C198 128 214 118 220 124 C225 129 221 142 211 148 L211 174 Z"
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M198 174 L198 148 C198 128 214 118 220 124 C225 129 221 142 211 148 L211 174 Z"
        fill={`url(#${hatchLightId})`}
      />

      {/* Classic fluted morning-glory gramophone horn body */}
      <path
        d="M198 134 C172 132 146 112 126 88 C114 74 104 42 92 24 C84 18 68 20 57 34 C44 50 40 78 52 102 C61 118 76 125 89 124 C118 122 156 135 196 146 Z"
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth="1.95"
        strokeLinejoin="round"
      />
      {/* Lower belly crosshatching for volume */}
      <path
        d="M84 123 C114 120 156 133 196 146 L197 139 C160 130 126 112 96 104 Z"
        fill={`url(#${hatchDenseId})`}
      />
      {/* Radiating fluted horn ribs converging into the throat */}
      <path
        d="M90 25 C120 68 158 118 197 136"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.15"
        opacity="0.7"
      />
      <path
        d="M104 46 C130 82 162 120 197 138"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.05"
        opacity="0.55"
      />
      <path
        d="M107 76 C135 100 166 125 197 141"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.05"
        opacity="0.55"
      />
      <path
        d="M98 106 C132 117 166 131 196 144"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.15"
        opacity="0.68"
      />

      {/* Flared horn bell opening (ellipse angled toward upper left) */}
      <ellipse
        cx="78"
        cy="73"
        rx="28"
        ry="49"
        transform="rotate(-22 78 73)"
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth="1.9"
      />
      <ellipse
        cx="78"
        cy="73"
        rx="23"
        ry="43"
        transform="rotate(-22 78 73)"
        fill={`url(#${hatchDenseId})`}
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.45"
      />
      {/* Deep inner acoustic throat inside the bell */}
      <ellipse
        cx="88"
        cy="77"
        rx="10"
        ry="18"
        transform="rotate(-22 88 77)"
        fill="currentColor"
        opacity="0.16"
        stroke="currentColor"
        strokeWidth="1.15"
      />
      {/* Delicate petal flutes inside the flared bell rim */}
      <path
        d="M66 31 L86 73 M53 54 L84 74 M52 84 L85 77 M67 110 L88 80 M92 117 L91 82"
        stroke="currentColor"
        strokeWidth="0.9"
        opacity="0.5"
      />

      {/* Decorative brass-ink elbow collar */}
      <circle
        cx="204"
        cy="141"
        r="9"
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <circle
        cx="204"
        cy="141"
        r="4"
        fill={`url(#${hatchDenseId})`}
        stroke="currentColor"
        strokeWidth="1.2"
      />

      {/* Side winding hand-crank on the right of the cabinet */}
      <g>
        {/* Horizontal crank axle protruding from cabinet side */}
        <line
          x1="228"
          y1="206"
          x2="250"
          y2="206"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <circle
          cx="250"
          cy="206"
          r="2.4"
          fill="var(--background)"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        {/* Rotating vertical crank handle arm around axle hub */}
        <g
          style={{
            transformOrigin: "250px 206px",
            transform: `rotate(${crankAngle}deg)`,
          }}
          className="transition-transform duration-700 ease-(--ease-expo) motion-reduce:transition-none"
        >
          <line
            x1="250"
            y1="206"
            x2="250"
            y2="225"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <rect
            x="247"
            y="222"
            width="16"
            height="6.5"
            rx="3.25"
            fill="var(--background)"
            stroke="currentColor"
            strokeWidth="1.65"
          />
        </g>
      </g>

      {/* Beveled vintage gramophone wooden cabinet plinth */}
      {/* Upper molded lip */}
      <path
        d="M48 174 L228 174 L235 182 L41 182 Z"
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinejoin="round"
      />
      <path
        d="M48 174 L228 174 L235 182 L41 182 Z"
        fill={`url(#${hatchLightId})`}
      />

      {/* Main cabinet body */}
      <rect
        x="48"
        y="182"
        width="180"
        height="48"
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth="1.95"
      />
      <rect
        x="48"
        y="182"
        width="180"
        height="48"
        fill={`url(#${hatchLightId})`}
      />

      {/* Recessed front cabinet panel + vintage nameplate */}
      <rect
        x="62"
        y="191"
        width="152"
        height="30"
        rx="2"
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <rect
        x="66"
        y="195"
        width="144"
        height="22"
        rx="1.5"
        fill={`url(#${hatchLightId})`}
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.55"
      />
      <rect
        x="110"
        y="199"
        width="56"
        height="14"
        rx="2"
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth="1.15"
      />
      <text
        x="138"
        y="209"
        textAnchor="middle"
        fill="currentColor"
        fontSize="7.2"
        fontWeight="700"
        letterSpacing="1.6"
        opacity="0.82"
      >
        NO. 1
      </text>

      {/* Lower stepped base molding */}
      <path
        d="M43 230 L233 230 L238 238 L38 238 Z"
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinejoin="round"
      />
      <path
        d="M43 230 L233 230 L238 238 L38 238 Z"
        fill={`url(#${hatchDenseId})`}
      />

      {/* Turned antique cabinet feet */}
      <rect
        x="48"
        y="238"
        width="18"
        height="5"
        rx="2"
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="210"
        y="238"
        width="18"
        height="5"
        rx="2"
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth="1.5"
      />

      {/* Perspective turntable platter + resting vinyl record */}
      <rect
        x="126"
        y="167"
        width="18"
        height="7"
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <ellipse
        cx="135"
        cy="167"
        rx="68"
        ry="12"
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth="1.85"
      />
      <ellipse
        cx="135"
        cy="165"
        rx="60"
        ry="9.5"
        fill={`url(#${hatchDenseId})`}
        stroke="currentColor"
        strokeWidth="1.4"
      />
      {/* Center paper label on perspective record */}
      <ellipse
        cx="135"
        cy="165"
        rx="20"
        ry="3.8"
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      {/* Center metal spindle */}
      <line
        x1="135"
        y1="158"
        x2="135"
        y2="165"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />

      {/* Pivoting tonearm + circular reproducer soundbox + needle */}
      <g className="gramophone-arm" data-engaged={isEngaged}>
        <path
          d="M204 150 L186 149 L174 154"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx="171"
          cy="155"
          r="6.2"
          fill="var(--background)"
          stroke="currentColor"
          strokeWidth="1.65"
        />
        <circle cx="171" cy="155" r="2.1" fill="currentColor" />
        <line
          x1="168"
          y1="159"
          x2="165"
          y2="163"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

function SpinningRecordDisc({
  track,
  isPlaying,
  onToggle,
}: {
  track: Track;
  isPlaying: boolean;
  onToggle: () => void;
}) {
  const uid = useId().replace(/:/g, "");
  const topArcId = `${uid}-disc-top`;
  const bottomArcId = `${uid}-disc-bottom`;

  const topTitle = trimArcLabel(track.title, 24);
  const bottomArtist = trimArcLabel(track.artist, 26);

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={
        isPlaying
          ? `Pause ${track.title} by ${track.artist}`
          : `Play ${track.title} by ${track.artist}`
      }
      className="group relative mx-auto block h-44 w-44 shrink-0 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:h-48 sm:w-48"
    >
      <div
        className="vinyl-disc-spin relative h-full w-full rounded-full"
        data-spinning={isPlaying}
      >
        <svg
          viewBox="0 0 200 200"
          aria-hidden="true"
          className="h-full w-full text-foreground"
        >
          <defs>
            {/* Top half clockwise arc for song title */}
            <path
              id={topArcId}
              d="M 42,100 A 58,58 0 1,1 158,100"
              fill="none"
            />
            {/* Bottom half left-to-right arc so artist stays right-side up */}
            <path
              id={bottomArcId}
              d="M 38,100 A 62,62 0 1,0 162,100"
              fill="none"
            />
          </defs>

          {/* Outer vinyl disc body */}
          <circle
            cx="100"
            cy="100"
            r="96"
            fill="var(--background)"
            stroke="currentColor"
            strokeWidth="2"
          />

          {/* Subtle glossy vinyl specular wedges so spin is unmistakably visible */}
          <path
            d="M 100 100 L 154 20 A 96 96 0 0 1 182 52 Z"
            fill="currentColor"
            opacity="0.08"
          />
          <path
            d="M 100 100 L 46 180 A 96 96 0 0 1 18 148 Z"
            fill="currentColor"
            opacity="0.08"
          />

          {/* Concentric micro-groove rings */}
          {[90, 84, 78, 72, 46].map((radius) => (
            <circle
              key={radius}
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth={radius === 46 ? "1.25" : "0.75"}
              opacity={radius === 46 ? "0.65" : "0.26"}
            />
          ))}

          {/* Printed curved song title directly on the spinning disc */}
          <text
            fill="currentColor"
            fontSize="10.5"
            fontWeight="700"
            letterSpacing="0.8"
          >
            <textPath
              href={`#${topArcId}`}
              startOffset="50%"
              textAnchor="middle"
            >
              {topTitle}
            </textPath>
          </text>

          {/* Printed curved artist name on the lower arc of the disc */}
          <text
            fill="currentColor"
            fontSize="8.8"
            fontWeight="500"
            letterSpacing="0.5"
            opacity="0.72"
          >
            <textPath
              href={`#${bottomArcId}`}
              startOffset="50%"
              textAnchor="middle"
            >
              {bottomArtist}
            </textPath>
          </text>

          {/* Two tiny registration dots on left & right of the printed ring */}
          <circle cx="40" cy="100" r="1.6" fill="currentColor" opacity="0.5" />
          <circle cx="160" cy="100" r="1.6" fill="currentColor" opacity="0.5" />
        </svg>

        {/* Center album artwork label inside the vinyl ring */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="relative h-[78px] w-[78px] overflow-hidden rounded-full border border-foreground/80 bg-muted sm:h-[84px] sm:w-[84px]">
            <Image
              src={track.artworkUrl}
              alt=""
              fill
              sizes="84px"
              className={`object-cover transition-all duration-300 ${
                isPlaying
                  ? "grayscale-[25%] contrast-105"
                  : "grayscale contrast-110 group-hover:grayscale-[30%]"
              }`}
            />
            {/* Center spindle ring & hole */}
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="h-4 w-4 rounded-full border-2 border-foreground bg-background shadow-xs" />
            </div>
          </div>
        </div>
      </div>

      {/* Subtle hover play/pause cue centered over spindle */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100"
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-foreground bg-background/90 text-foreground">
          {isPlaying ? (
            <Pause className="h-4 w-4" />
          ) : (
            <Play className="h-4 w-4 translate-x-[1px]" />
          )}
        </span>
      </span>
    </button>
  );
}

export default function GramophonePlayer({ tracks }: { tracks: Track[] }) {
  const {
    activeTrackId,
    playingId,
    currentTime,
    duration,
    isLoading,
    errorMessage,
    selectAndPlay,
    toggle,
    seek,
  } = usePreview();

  const [crankAngle, setCrankAngle] = useState(0);

  if (tracks.length === 0) return null;

  const activeIndex = Math.max(
    0,
    tracks.findIndex((t) => t.trackId === activeTrackId)
  );
  const activeTrack = tracks[activeIndex] ?? tracks[0];
  const isPlaying = playingId === activeTrack.trackId;
  const isEngaged = isPlaying || isLoading;
  const progressPercent =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const windCrank = () => setCrankAngle((prev) => prev + 360);

  const handleToggleActive = () => {
    if (!isPlaying) windCrank();
    toggle(activeTrack);
  };

  const handlePickTrack = (track: Track) => {
    windCrank();
    selectAndPlay(track);
  };

  const handleStep = (delta: number) => {
    const nextIndex = (activeIndex + delta + tracks.length) % tracks.length;
    const nextTrack = tracks[nextIndex];
    if (nextTrack) {
      windCrank();
      selectAndPlay(nextTrack);
    }
  };

  return (
    <div className="space-y-5">
      {/* Main monochrome ink-framed Gramophone + Spinning Disc Card */}
      <div className="border border-border bg-background p-5 sm:p-6">
        <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-[220px_1fr]">
          {/* Left: Vintage Ink-Drawing Gramophone */}
          <div className="flex flex-col items-center">
            <GramophoneIllustration
              isPlaying={isPlaying}
              isEngaged={isEngaged}
              crankAngle={crankAngle}
            />
          </div>

          {/* Right: Playing Vinyl/CD Card with Song Title on the Disc */}
          <div className="flex min-w-0 flex-col items-center gap-4 border-t border-border pt-5 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
            <SpinningRecordDisc
              track={activeTrack}
              isPlaying={isPlaying}
              onToggle={handleToggleActive}
            />

            <div className="w-full space-y-3 text-center sm:text-left">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 text-left">
                  <a
                    href={activeTrack.trackUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline inline-flex max-w-full items-center gap-1 text-base font-medium leading-snug text-foreground"
                  >
                    <span className="truncate">{activeTrack.title}</span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
                    />
                  </a>
                  <p className="truncate text-xs text-muted-foreground">
                    {activeTrack.artist}
                  </p>
                </div>

                <span
                  aria-live="polite"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border px-2.5 py-0.5 text-xs text-muted-foreground"
                >
                  {isPlaying ? (
                    <>
                      <span
                        aria-hidden="true"
                        className="flex h-2.5 w-2.5 items-end justify-center gap-[1.5px]"
                      >
                        {[0, 1, 2].map((bar) => (
                          <span
                            key={bar}
                            className="eq-bar h-full w-[1.5px] rounded-full bg-foreground"
                            style={{ animationDelay: `${bar * -0.25}s` }}
                          />
                        ))}
                      </span>
                      <span className="text-foreground">Spinning</span>
                    </>
                  ) : isLoading ? (
                    <span>Loading…</span>
                  ) : (
                    <span>Ready</span>
                  )}
                </span>
              </div>

              {/* Seekable progress bar */}
              <div className="space-y-1">
                <div className="relative flex items-center">
                  <input
                    type="range"
                    min={0}
                    max={Math.max(1, duration)}
                    step={0.25}
                    value={Math.min(currentTime, duration)}
                    onChange={(e) => seek(Number(e.target.value))}
                    aria-label={`Seek preview position for ${activeTrack.title}`}
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-border accent-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                    style={{
                      background: `linear-gradient(to right, var(--foreground) ${progressPercent}%, var(--border) ${progressPercent}%)`,
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] tabular-nums text-muted-foreground">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              {/* Transport controls */}
              <div className="flex items-center justify-between pt-0.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStep(-1)}
                    aria-label="Previous song"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-foreground/50 hover:bg-muted"
                  >
                    <SkipBack aria-hidden="true" className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleActive}
                    aria-label={
                      isPlaying
                        ? `Pause ${activeTrack.title}`
                        : `Play ${activeTrack.title}`
                    }
                    className="inline-flex h-9 items-center gap-2 rounded-full bg-foreground px-4 text-xs font-medium text-background transition-transform motion-reduce:transition-none hover:scale-[1.02] active:scale-[0.98]"
                  >
                    {isPlaying ? (
                      <>
                        <Pause aria-hidden="true" className="h-3.5 w-3.5" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play
                          aria-hidden="true"
                          className="h-3.5 w-3.5 translate-x-[0.5px]"
                        />
                        <span>Play record</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStep(1)}
                    aria-label="Next song"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-foreground/50 hover:bg-muted"
                  >
                    <SkipForward aria-hidden="true" className="h-3.5 w-3.5" />
                  </button>
                </div>

                <a
                  href={activeTrack.trackUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline text-xs text-muted-foreground hover:text-foreground"
                >
                  Full song
                </a>
              </div>

              {errorMessage ? (
                <p role="alert" className="text-xs text-muted-foreground">
                  {errorMessage}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {/* Record sleeve selector rack */}
      <div>
        <p className="mb-2.5 text-xs text-muted-foreground">
          Choose a record to spin
        </p>
        <ul
          role="list"
          className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
        >
          {tracks.map((track) => {
            const isSelected = track.trackId === activeTrack.trackId;
            const isTrackPlaying = playingId === track.trackId;

            return (
              <li key={track.trackId} className="min-w-0">
                <button
                  type="button"
                  onClick={() => handlePickTrack(track)}
                  aria-current={isSelected ? "true" : undefined}
                  aria-label={
                    isTrackPlaying
                      ? `Pause ${track.title} by ${track.artist}`
                      : `Play ${track.title} by ${track.artist}`
                  }
                  className={`group flex w-full items-center gap-2.5 border px-2.5 py-2 text-left transition-colors ${
                    isSelected
                      ? "border-foreground bg-muted/40"
                      : "border-border bg-background hover:border-foreground/50"
                  }`}
                >
                  {/* Mini album sleeve + peeking vinyl disc */}
                  <div className="relative h-9 w-11 shrink-0">
                    {/* Peeking disc behind sleeve */}
                    <span
                      aria-hidden="true"
                      className={`absolute top-0.5 left-2 h-8 w-8 rounded-full border border-foreground/75 bg-background transition-transform duration-300 ease-(--ease-expo) motion-reduce:transition-none ${
                        isSelected
                          ? "translate-x-1.5"
                          : "translate-x-0 group-hover:translate-x-1"
                      }`}
                    >
                      <span className="absolute inset-[6px] rounded-full border border-foreground/35" />
                      <span className="absolute inset-[12px] rounded-full bg-foreground/70" />
                    </span>

                    {/* Square monochrome record sleeve */}
                    <span className="relative block h-9 w-9 overflow-hidden border border-foreground/75 bg-muted">
                      <Image
                        src={track.artworkUrl}
                        alt=""
                        fill
                        sizes="36px"
                        className={`object-cover transition-all duration-300 ${
                          isSelected
                            ? "grayscale-[20%]"
                            : "grayscale group-hover:grayscale-[35%]"
                        }`}
                      />
                    </span>
                  </div>

                  {/* Song title & artist */}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium leading-tight text-foreground">
                      {track.title}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] leading-tight text-muted-foreground">
                      {track.artist}
                    </p>
                  </div>

                  {/* Live equalizer only when spinning so full titles have breathing room */}
                  {isTrackPlaying ? (
                    <span
                      aria-hidden="true"
                      className="flex h-3 w-3 shrink-0 items-end justify-center gap-[1.5px] text-foreground"
                    >
                      {[0, 1, 2].map((bar) => (
                        <span
                          key={bar}
                          className="eq-bar h-full w-[1.5px] rounded-full bg-foreground"
                          style={{ animationDelay: `${bar * -0.25}s` }}
                        />
                      ))}
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
