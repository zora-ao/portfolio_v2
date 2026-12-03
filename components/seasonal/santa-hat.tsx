"use client";

import { useSnow } from "@/hooks/use-snow";

export default function SantaHat() {
  const { available } = useSnow();
  if (!available) return null;

  return (
    <svg
      viewBox="0 0 64 56"
      aria-hidden
      className="santa-hat fade-in pointer-events-none absolute -top-[0.36em] -left-[0.1em] w-[0.7em] -rotate-[14deg]"
    >
      <path
        d="M8 42C12 22 26 8 46 6c8-1 14 4 12 14-6-4-10 2-8 22Z"
        className="hat-body"
      />
      <rect x="3" y="38" width="54" height="13" rx="6.5" className="hat-trim" />
      <circle cx="57" cy="21" r="6.5" className="hat-trim" />
    </svg>
  );
}
