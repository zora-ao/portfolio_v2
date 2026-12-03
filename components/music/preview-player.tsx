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
  const loadedIdRef = useRef<number | null>(null);
  const [playingId, setPlayingId] = useState<number | null>(null);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "none";
    const started = () => setPlayingId(loadedIdRef.current);
    const stopped = () => setPlayingId(null);
    const stopEvents = ["pause", "ended", "error", "emptied"] as const;

    audio.addEventListener("playing", started);
    stopEvents.forEach((event) => audio.addEventListener(event, stopped));
    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.removeEventListener("playing", started);
      stopEvents.forEach((event) => audio.removeEventListener(event, stopped));
      audioRef.current = null;
    };
  }, []);

  const toggle = useCallback((track: Track) => {
    const audio = audioRef.current;
    if (!audio) return;

    if (loadedIdRef.current === track.trackId && !audio.paused) {
      audio.pause();
      return;
    }

    if (loadedIdRef.current !== track.trackId) {
      loadedIdRef.current = track.trackId;
      audio.src = track.previewUrl;
    }
    audio.play().catch(() => undefined);
  }, []);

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
