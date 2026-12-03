import "server-only";

import { lookupUrl, searchUrl } from "@/lib/music/itunes-url";
import { parseTracks, type Track } from "@/lib/music/schemas";

const TIMEOUT_MS = 5_000;

async function fetchTracks({
  url,
  init,
}: {
  url: string;
  init: RequestInit;
}): Promise<Track[] | null> {
  try {
    const response = await fetch(url, {
      ...init,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) return null;
    return parseTracks(await response.json());
  } catch {
    return null;
  }
}

export async function lookupTracks(
  ids: readonly number[]
): Promise<Track[] | null> {
  const tracks = await fetchTracks({
    url: lookupUrl(ids),
    init: { next: { revalidate: 86_400 } },
  });
  if (!tracks) return null;

  return ids.flatMap((id) => tracks.filter((track) => track.trackId === id));
}

export function searchTracks(term: string): Promise<Track[] | null> {
  return fetchTracks({ url: searchUrl(term), init: { cache: "no-store" } });
}
