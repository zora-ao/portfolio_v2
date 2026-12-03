"use client";

import Image from "next/image";
import { useEffect, useId, useState, useTransition } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { pickSong } from "@/actions/music-actions";
import {
  PickNameSchema,
  TrackSchema,
  type PickResult,
  type StoredPick,
  type Track,
} from "@/lib/music/schemas";

const SearchResponseSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("results"), tracks: z.array(TrackSchema) }),
  z.object({ kind: z.literal("unavailable") }),
]);

type SearchState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "results"; tracks: Track[] }
  | { kind: "unavailable" };

const DEBOUNCE_MS = 300;

async function fetchSearch({
  term,
  signal,
}: {
  term: string;
  signal: AbortSignal;
}): Promise<SearchState> {
  try {
    const response = await fetch(
      `/api/music/search?q=${encodeURIComponent(term)}`,
      { signal }
    );
    const parsed = SearchResponseSchema.safeParse(await response.json());
    return parsed.success ? parsed.data : { kind: "unavailable" };
  } catch {
    return { kind: "unavailable" };
  }
}

function reportFailure(
  result: Exclude<PickResult, { kind: "picked" } | { kind: "invalid-name" }>
) {
  switch (result.kind) {
    case "rate-limited": {
      const minutes = Math.ceil(result.retryAfterSeconds / 60);
      toast(
        `You picked a song recently. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`
      );
      return;
    }
    case "invalid":
      toast("That song can't be picked.");
      return;
    case "unavailable":
      toast("Picking is unavailable right now.");
      return;
    default: {
      const _exhaustive: never = result;
      void _exhaustive;
    }
  }
}

export default function SongSearch({
  onPicked,
}: {
  onPicked: (pick: StoredPick) => void;
}) {
  const inputId = useId();
  const nameId = useId();
  const [term, setTerm] = useState("");
  const [search, setSearch] = useState<SearchState>({ kind: "idle" });
  const [confirmingId, setConfirmingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [nameInvalid, setNameInvalid] = useState(false);
  const nameErrorId = useId();
  const [announcement, setAnnouncement] = useState("");
  const [pending, startTransition] = useTransition();

  const query = term.trim();
  const searching = query.length >= 2;

  useEffect(() => {
    if (!searching) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearch({ kind: "loading" });
      const next = await fetchSearch({ term: query, signal: controller.signal });
      if (!controller.signal.aborted) setSearch(next);
    }, DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, searching]);

  const reset = () => {
    setTerm("");
    setSearch({ kind: "idle" });
    setConfirmingId(null);
    setName("");
    setNameInvalid(false);
  };

  const confirm = (track: Track) => {
    if (!PickNameSchema.safeParse(name).success) {
      setNameInvalid(true);
      return;
    }

    startTransition(async () => {
      const result = await pickSong({ trackId: track.trackId, name });
      if (result.kind === "invalid-name") {
        setNameInvalid(true);
        return;
      }
      if (result.kind !== "picked") {
        reportFailure(result);
        return;
      }
      onPicked(result.pick);
      setAnnouncement(`${track.title} by ${track.artist} is now the visitor's pick.`);
      reset();
    });
  };

  return (
    <div className="mt-10">
      <label htmlFor={inputId} className="text-sm font-medium text-foreground">
        Search a song
      </label>
      <input
        id={inputId}
        type="search"
        value={term}
        placeholder="Song or artist"
        autoComplete="off"
        onChange={(event) => {
          setTerm(event.target.value);
          setConfirmingId(null);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") reset();
        }}
        className="mt-2 w-full rounded-none border-0 border-b border-foreground/25 bg-transparent px-0 py-2 text-foreground placeholder:text-muted-foreground focus-visible:border-foreground focus-visible:outline-none"
      />

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>

      {searching && search.kind === "loading" && (
        <p className="mt-4 text-sm text-muted-foreground">Searching...</p>
      )}

      {searching && search.kind === "unavailable" && (
        <p className="mt-4 text-sm text-muted-foreground">
          Search is unavailable right now.
        </p>
      )}

      {searching && search.kind === "results" && search.tracks.length === 0 && (
        <p className="mt-4 text-sm text-muted-foreground">No songs found.</p>
      )}

      {searching && search.kind === "results" && search.tracks.length > 0 && (
        <ul className="mt-4 border-b border-border">
          {search.tracks.map((track) => (
            <li key={track.trackId} className="border-t border-border py-3">
              <div className="flex items-center gap-3">
                <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded bg-muted">
                  <Image
                    src={track.artworkUrl}
                    alt=""
                    fill
                    sizes="40px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">
                    {track.title}
                  </p>
                  <p className="truncate text-sm text-muted-foreground">
                    {track.artist}
                  </p>
                </div>
                {confirmingId !== track.trackId && (
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmingId(track.trackId);
                      setName("");
                    }}
                    aria-label={`Pick ${track.title} by ${track.artist}`}
                    className="shrink-0 rounded-full border border-border px-3 py-1 text-sm text-foreground transition-colors hover:border-foreground"
                  >
                    Pick
                  </button>
                )}
              </div>

              {confirmingId === track.trackId && (
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    confirm(track);
                  }}
                  className="mt-3 flex flex-wrap items-end gap-3 pl-13"
                >
                  <div className="min-w-40 flex-1">
                    <label
                      htmlFor={nameId}
                      className="text-xs text-muted-foreground"
                    >
                      Your first name (optional)
                    </label>
                    <input
                      id={nameId}
                      value={name}
                      maxLength={24}
                      autoFocus
                      aria-invalid={nameInvalid}
                      aria-describedby={nameInvalid ? nameErrorId : undefined}
                      onChange={(event) => {
                        setName(event.target.value);
                        setNameInvalid(false);
                      }}
                      className="w-full rounded-none border-0 border-b border-foreground/25 bg-transparent px-0 py-1 text-sm text-foreground focus-visible:border-foreground focus-visible:outline-none"
                    />
                    {nameInvalid && (
                      <p id={nameErrorId} className="mt-1 text-xs text-foreground">
                        Use letters only, up to 24 characters.
                      </p>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={pending}
                    className="rounded-full bg-foreground px-4 py-1.5 text-sm font-medium text-background transition-opacity disabled:opacity-50"
                  >
                    {pending ? "Picking..." : "Pick this song"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingId(null)}
                    className="py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Cancel
                  </button>
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
