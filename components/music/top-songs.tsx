import { PreviewProvider } from "@/components/music/preview-player";
import TrackCard from "@/components/music/track-card";
import type { Track } from "@/lib/music/schemas";

export default function TopSongs({ tracks }: { tracks: Track[] }) {
  if (tracks.length === 0) return null;

  return (
    <div className="mt-10">
      <p className="mb-3 text-sm font-medium text-foreground">Top Songs</p>
      <PreviewProvider>
        <ul className="flex flex-wrap gap-2">
          {tracks.map((track) => (
            <li key={track.trackId} className="max-w-full min-w-0">
              <TrackCard track={track} />
            </li>
          ))}
        </ul>
      </PreviewProvider>
    </div>
  );
}
