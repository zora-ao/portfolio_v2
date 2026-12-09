import { InView } from "@/components/motion/reveal";
import { PreviewProvider } from "@/components/music/preview-player";
import GramophonePlayer from "@/components/music/gramophone-player";
import type { Track } from "@/lib/music/schemas";

export default function TopSongs({ tracks }: { tracks: Track[] }) {
  if (tracks.length === 0) return null;

  return (
    <footer id="music" aria-labelledby="top-songs" className="scroll-mt-24">
      <InView className="border-t border-border pt-12">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="top-songs"
            className="text-sm font-medium text-foreground"
          >
            Top Songs
          </h2>
          <p className="text-xs text-muted-foreground">
            Pick a record below to spin a 30 second preview
          </p>
        </div>

        <PreviewProvider initialTrackId={tracks[0]?.trackId ?? null}>
          <GramophonePlayer tracks={tracks} />
        </PreviewProvider>
      </InView>
    </footer>
  );
}
