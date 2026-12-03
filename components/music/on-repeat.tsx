import { Reveal } from "@/components/motion/reveal";
import { PreviewProvider } from "@/components/music/preview-player";
import TrackCard from "@/components/music/track-card";
import type { Track } from "@/lib/music/schemas";

export default function OnRepeat({ tracks }: { tracks: Track[] }) {
  if (tracks.length === 0) return null;

  return (
    <Reveal delay={0.45} className="pt-10 lg:pt-14">
      <p className="mb-2 text-xs text-muted-foreground">On repeat</p>
      <PreviewProvider>
        <ul className="flex flex-wrap gap-2">
          {tracks.map((track) => (
            <li key={track.trackId} className="max-w-full min-w-0">
              <TrackCard track={track} />
            </li>
          ))}
        </ul>
      </PreviewProvider>
    </Reveal>
  );
}
