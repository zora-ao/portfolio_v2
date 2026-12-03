import type { Track } from "./schemas";

export function resolveFavorites({
  ids,
  fetched,
  snapshot,
}: {
  ids: readonly number[];
  fetched: Track[] | null;
  snapshot: readonly Track[];
}): Track[] {
  const byId = (tracks: readonly Track[], id: number) =>
    tracks.find((track) => track.trackId === id);

  return ids.flatMap((id) => {
    const track = byId(fetched ?? [], id) ?? byId(snapshot, id);
    return track ? [track] : [];
  });
}
