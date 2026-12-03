import { z } from "zod";

export const TrackSchema = z.object({
  trackId: z.number().int().positive(),
  title: z.string(),
  artist: z.string(),
  artworkUrl: z.url(),
  previewUrl: z.url(),
  trackUrl: z.url(),
});

export type Track = z.infer<typeof TrackSchema>;

const ITunesSongSchema = z.object({
  trackId: z.number().int().positive(),
  trackName: z.string(),
  artistName: z.string(),
  artworkUrl100: z.url(),
  previewUrl: z.url().optional(),
  trackViewUrl: z.url(),
  trackExplicitness: z.string().optional(),
});

const ITunesResponseSchema = z.object({ results: z.array(z.unknown()) });

function toTrack(item: unknown): Track[] {
  const parsed = ITunesSongSchema.safeParse(item);
  if (!parsed.success) return [];

  const song = parsed.data;
  if (song.trackExplicitness === "explicit" || !song.previewUrl) return [];

  return [
    {
      trackId: song.trackId,
      title: song.trackName,
      artist: song.artistName,
      artworkUrl: song.artworkUrl100.replace("100x100", "300x300"),
      previewUrl: song.previewUrl,
      trackUrl: song.trackViewUrl,
    },
  ];
}

export function parseTracks(payload: unknown): Track[] {
  const parsed = ITunesResponseSchema.safeParse(payload);
  return parsed.success ? parsed.data.results.flatMap(toTrack) : [];
}

const NAME_PATTERN = /^\p{L}[\p{L} '-]*$/u;

export const PickNameSchema = z
  .string()
  .trim()
  .transform((name) => (name === "" ? null : name))
  .pipe(z.string().max(24).regex(NAME_PATTERN).nullable());

export const PickInputSchema = z.object({
  trackId: z.number().int().positive(),
  name: PickNameSchema,
});

export type PickInput = z.input<typeof PickInputSchema>;

export const StoredPickSchema = z.object({
  track: TrackSchema,
  name: z.string().nullable(),
  pickedAt: z.iso.datetime(),
});

export type StoredPick = z.infer<typeof StoredPickSchema>;

function parseJson(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function parseStoredPick(raw: unknown): StoredPick | null {
  const value = typeof raw === "string" ? parseJson(raw) : raw;
  const parsed = StoredPickSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

export type PickResult =
  | { kind: "picked"; pick: StoredPick }
  | { kind: "rate-limited"; retryAfterSeconds: number }
  | { kind: "invalid" }
  | { kind: "unavailable" };
