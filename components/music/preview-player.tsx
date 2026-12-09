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
  activeTrackId: number | null;
  playingId: number | null;
  currentTime: number;
  duration: number;
  isLoading: boolean;
  errorMessage: string | null;
  toggle: (track: Track) => void;
  selectAndPlay: (track: Track) => void;
  seek: (seconds: number) => void;
};

const PreviewContext = createContext<PreviewControls | null>(null);

function playNeedleDropCue() {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Subtle soft mechanical needle tap + 90ms warm vinyl static whisper
    const bufferSize = Math.floor(ctx.sampleRate * 0.14);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const t = i / bufferSize;
      const env = Math.sin(t * Math.PI) * Math.exp(-t * 5);
      const pop = i > 180 && i < 240 ? 0.55 : 0;
      data[i] = ((Math.random() * 2 - 1) * 0.25 + pop) * env;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1450, now);
    filter.Q.setValueAtTime(1.4, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.15);

    window.setTimeout(() => {
      ctx.close().catch(() => undefined);
    }, 260);
  } catch {
    // Ignore audio context restrictions gracefully
  }
}

export function PreviewProvider({
  children,
  initialTrackId = null,
}: {
  children: React.ReactNode;
  initialTrackId?: number | null;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadedIdRef = useRef<number | null>(null);

  const [activeTrackId, setActiveTrackId] = useState<number | null>(
    initialTrackId
  );
  const [playingId, setPlayingId] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(30);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "none";

    const onPlaying = () => {
      setPlayingId(loadedIdRef.current);
      setIsLoading(false);
      setErrorMessage(null);
    };
    const onWaiting = () => {
      if (!audio.paused) setIsLoading(true);
    };
    const onTimeUpdate = () => {
      setCurrentTime(Number.isFinite(audio.currentTime) ? audio.currentTime : 0);
    };
    const onLoadedMetadata = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
    };
    const onPause = () => {
      setPlayingId(null);
      setIsLoading(false);
    };
    const onEnded = () => {
      setPlayingId(null);
      setIsLoading(false);
      setCurrentTime(0);
    };
    const onError = () => {
      setPlayingId(null);
      setIsLoading(false);
      setErrorMessage("Preview unavailable right now. Open on Apple Music to listen.");
    };

    audio.addEventListener("playing", onPlaying);
    audio.addEventListener("waiting", onWaiting);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);
    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.removeEventListener("playing", onPlaying);
      audio.removeEventListener("waiting", onWaiting);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
      audioRef.current = null;
    };
  }, []);

  const startTrack = useCallback((track: Track) => {
    const audio = audioRef.current;
    if (!audio) return;

    setActiveTrackId(track.trackId);
    setErrorMessage(null);
    setIsLoading(true);
    playNeedleDropCue();

    if (loadedIdRef.current !== track.trackId) {
      loadedIdRef.current = track.trackId;
      audio.src = track.previewUrl;
      setCurrentTime(0);
      setDuration(30);
    }

    audio.play().catch(() => {
      setIsLoading(false);
      setPlayingId(null);
    });
  }, []);

  const toggle = useCallback(
    (track: Track) => {
      const audio = audioRef.current;
      if (!audio) return;

      if (loadedIdRef.current === track.trackId && !audio.paused) {
        audio.pause();
        return;
      }

      startTrack(track);
    },
    [startTrack]
  );

  const selectAndPlay = useCallback(
    (track: Track) => {
      const audio = audioRef.current;
      if (!audio) return;

      if (loadedIdRef.current === track.trackId && !audio.paused) {
        audio.pause();
        return;
      }

      if (loadedIdRef.current !== track.trackId) {
        audio.pause();
      }
      startTrack(track);
    },
    [startTrack]
  );

  const seek = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(seconds)) return;
    const clamped = Math.max(0, Math.min(seconds, audio.duration || 30));
    audio.currentTime = clamped;
    setCurrentTime(clamped);
  }, []);

  const controls = useMemo(
    () => ({
      activeTrackId,
      playingId,
      currentTime,
      duration,
      isLoading,
      errorMessage,
      toggle,
      selectAndPlay,
      seek,
    }),
    [
      activeTrackId,
      playingId,
      currentTime,
      duration,
      isLoading,
      errorMessage,
      toggle,
      selectAndPlay,
      seek,
    ]
  );

  return (
    <PreviewContext.Provider value={controls}>
      {children}
    </PreviewContext.Provider>
  );
}

export function usePreview(): PreviewControls {
  const controls = useContext(PreviewContext);
  if (!controls) {
    throw new Error("usePreview must be used inside PreviewProvider");
  }
  return controls;
}
