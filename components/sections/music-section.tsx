import { SectionHeading } from "@/components/motion/reveal";
import { PreviewProvider } from "@/components/music/preview-player";
import TrackCard from "@/components/music/track-card";
import VisitorPick from "@/components/music/visitor-pick";
import { FAVORITE_SNAPSHOT, FAVORITE_TRACK_IDS } from "@/data/music";
import { resolveFavorites } from "@/lib/music/favorites";
import { lookupTracks } from "@/lib/music/itunes";

function SubHeading({ children }: { children: string }) {
  return (
    <h3 className="mb-6 text-base font-semibold text-foreground">{children}</h3>
  );
}

export default async function MusicSection() {
  const favorites = resolveFavorites({
    ids: FAVORITE_TRACK_IDS,
    fetched: await lookupTracks(FAVORITE_TRACK_IDS),
    snapshot: FAVORITE_SNAPSHOT,
  });

  return (
    <section id="music" className="py-16 lg:py-24">
      <SectionHeading title="Music" />

      <PreviewProvider>
        <SubHeading>On repeat</SubHeading>
        {favorites.length > 0 ? (
          <ul className="flex flex-wrap gap-3">
            {favorites.map((track) => (
              <li key={track.trackId} className="max-w-full">
                <TrackCard track={track} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">
            Songs are unavailable right now.
          </p>
        )}
        <VisitorPick />
      </PreviewProvider>
    </section>
  );
}
