import { InView } from "@/components/motion/reveal";
import { PreviewProvider } from "@/components/music/preview-player";
import TrackCard from "@/components/music/track-card";
import type { Track } from "@/lib/music/schemas";

export default function TopSongs({ tracks }: { tracks: Track[] }) {
  if (tracks.length === 0) return null;

  return (
    <footer aria-labelledby="top-songs">
      <InView className="border-t border-border pt-10">
        <h2 id="top-songs" className="mb-3 text-sm font-medium text-foreground">
          Top Songs
        </h2>
        <PreviewProvider>
          <ul className="flex flex-wrap gap-2">
            {tracks.map((track) => (
              <li key={track.trackId} className="max-w-full min-w-0">
                <TrackCard track={track} />
              </li>
            ))}
          </ul>
        </PreviewProvider>
      </InView>
    </footer>
  );
}
