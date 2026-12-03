"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type { Track } from "@/lib/music/schemas";

type PreviewControls = {
  playingId: number | null;
  toggle: (track: Track) => void;
};

const PreviewContext = createContext<PreviewControls | null>(null);

export function PreviewProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = useState<number | null>(null);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "none";
    const stop = () => setPlayingId(null);
    audio.addEventListener("ended", stop);
    audio.addEventListener("error", stop);
    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.removeEventListener("ended", stop);
      audio.removeEventListener("error", stop);
      audioRef.current = null;
    };
  }, []);

  const toggle = useCallback(
    (track: Track) => {
      const audio = audioRef.current;
      if (!audio) return;

      if (playingId === track.trackId) {
        audio.pause();
        setPlayingId(null);
        return;
      }

      audio.src = track.previewUrl;
      setPlayingId(track.trackId);
      audio.play().catch(() => setPlayingId(null));
    },
    [playingId]
  );

  const controls = useMemo(() => ({ playingId, toggle }), [playingId, toggle]);

  return (
    <PreviewContext.Provider value={controls}>
      {children}
    </PreviewContext.Provider>
  );
}

export function usePreview(): PreviewControls {
  const controls = useContext(PreviewContext);
  if (!controls) throw new Error("usePreview must be used inside PreviewProvider");
  return controls;
}
