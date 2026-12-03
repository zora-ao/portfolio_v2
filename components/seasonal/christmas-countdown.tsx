"use client";

import { useSyncExternalStore } from "react";
import { Gift } from "lucide-react";

import { christmasCountdown } from "@/lib/seasonal/christmas";

const POLL_MS = 250;

function subscribe(onChange: () => void): () => void {
  const id = setInterval(onChange, POLL_MS);
  return () => clearInterval(id);
}

const currentSecond = () => Math.floor(Date.now() / 1000);
const serverSecond = () => null;

function Unit({ value, short, long }: { value: number | null; short: string; long: string }) {
  return (
    <span>
      <span className="text-2xl">
        {value === null ? "--" : String(value).padStart(2, "0")}
      </span>
      <span aria-hidden className="ml-0.5 text-xs font-medium text-muted-foreground">
        {short}
      </span>
      <span className="sr-only"> {long}</span>
    </span>
  );
}

function Label({ children }: { children: string }) {
  return (
    <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
      <Gift aria-hidden className="h-3.5 w-3.5 text-(--light-red)" />
      {children}
    </p>
  );
}

export default function ChristmasCountdown() {
  const second = useSyncExternalStore(subscribe, currentSecond, serverSecond);
  const countdown = second === null ? null : christmasCountdown(new Date(second * 1000));

  if (countdown?.kind === "off-season") return null;

  if (countdown?.kind === "christmas" || countdown?.kind === "after") {
    return (
      <div className="mt-6 h-14">
        <Label>{countdown.kind === "christmas" ? "It's here" : "See you in the new year"}</Label>
        <p className="mt-1 text-2xl font-semibold text-foreground">
          {countdown.kind === "christmas" ? "Merry Christmas" : "Happy holidays"}
        </p>
      </div>
    );
  }

  const parts = countdown ?? { days: null, hours: null, minutes: null, seconds: null };

  return (
    <div className="mt-6 h-14">
      <Label>Christmas in</Label>
      <p
        role="timer"
        className="mt-1 flex items-baseline gap-3 font-semibold text-foreground tabular-nums"
      >
        <Unit value={parts.days} short="d" long="days" />
        <Unit value={parts.hours} short="h" long="hours" />
        <Unit value={parts.minutes} short="m" long="minutes" />
        <Unit value={parts.seconds} short="s" long="seconds" />
      </p>
    </div>
  );
}
