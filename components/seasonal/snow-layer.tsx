"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

import { useSnow } from "@/hooks/use-snow";

const Snowfall = dynamic(() => import("@/components/seasonal/snowfall"), {
  ssr: false,
});

const IDLE_TIMEOUT_MS = 3000;

function whenIdle(callback: () => void): () => void {
  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(callback, { timeout: IDLE_TIMEOUT_MS });
    return () => window.cancelIdleCallback(id);
  }
  const id = setTimeout(callback, IDLE_TIMEOUT_MS / 2);
  return () => clearTimeout(id);
}

export default function SnowLayer() {
  const { snowing } = useSnow();
  const [idle, setIdle] = useState(false);

  useEffect(() => {
    if (!snowing || idle) return;
    return whenIdle(() => setIdle(true));
  }, [snowing, idle]);

  return snowing && idle ? <Snowfall /> : null;
}
