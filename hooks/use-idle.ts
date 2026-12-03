"use client";

import { useEffect, useState } from "react";

const IDLE_TIMEOUT_MS = 3000;

function whenIdle(callback: () => void): () => void {
  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(callback, { timeout: IDLE_TIMEOUT_MS });
    return () => window.cancelIdleCallback(id);
  }
  const id = setTimeout(callback, IDLE_TIMEOUT_MS / 2);
  return () => clearTimeout(id);
}

export function useIdle(enabled: boolean): boolean {
  const [idle, setIdle] = useState(false);

  useEffect(() => {
    if (!enabled || idle) return;
    return whenIdle(() => setIdle(true));
  }, [enabled, idle]);

  return idle;
}
