"use client";

import { useSnow } from "@/hooks/use-snow";

const BULBS = 60;
const COLORS = ["red", "gold", "green", "blue", "white"] as const;

function Bulb({ index }: { index: number }) {
  const tone = COLORS[index % COLORS.length];
  return (
    <svg
      viewBox="0 0 48 40"
      width="48"
      height="40"
      className="shrink-0"
      aria-hidden
    >
      <path
        d="M0 6 Q24 18 48 6"
        className="light-wire"
        fill="none"
        strokeWidth="1.25"
      />
      <rect x="21.5" y="11" width="5" height="5" rx="1" className="light-cap" />
      <path
        d="M24 15c-3.2 0-5 3-5 6.5 0 3.6 2.4 6.5 5 6.5s5-2.9 5-6.5c0-3.5-1.8-6.5-5-6.5z"
        className={`light-bulb light-${tone}`}
        style={{
          animationDelay: `${((index * 0.37) % 2.4).toFixed(2)}s`,
          animationDuration: `${1.8 + (index % 5) * 0.3}s`,
        }}
      />
    </svg>
  );
}

export default function StringLights() {
  const { available, enabled } = useSnow();

  if (!available) return null;

  return (
    <div
      aria-hidden
      data-twinkle={enabled ? "on" : "off"}
      className="string-lights fade-in pointer-events-none absolute inset-x-0 top-0 z-30 flex h-10 overflow-hidden"
    >
      {Array.from({ length: BULBS }, (_, index) => (
        <Bulb key={index} index={index} />
      ))}
    </div>
  );
}
