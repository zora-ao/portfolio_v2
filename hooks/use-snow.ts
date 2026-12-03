"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

import { isSnowSeason, resolveSnow } from "@/lib/seasonal/snow";

const KEY = "snow";
const listeners = new Set<() => void>();
let memory: string | null = null;

function readStored(): string | null {
  try {
    return localStorage.getItem(KEY) ?? memory;
  } catch {
    return memory;
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function setStored(value: "on" | "off"): void {
  try {
    localStorage.setItem(KEY, value);
  } catch {
    memory = value;
  }
  listeners.forEach((listener) => listener());
}

const noop = () => () => {};

export function useSnow() {
  const { resolvedTheme } = useTheme();
  const inSeason = useSyncExternalStore(
    noop,
    () => isSnowSeason(new Date()),
    () => false
  );
  const stored = useSyncExternalStore(subscribe, readStored, () => "off");

  const available = inSeason && resolvedTheme === "dark";
  const enabled = available && resolveSnow({ inSeason, stored });

  return {
    available,
    enabled,
    toggle: () => setStored(enabled ? "off" : "on"),
  };
}
