"use client";

import { useIdle } from "@/hooks/use-idle";
import { useSnow } from "@/hooks/use-snow";

const BULBS = 44;
const COLORS = ["red", "gold", "green", "blue", "white"] as const;

export default function StringLights() {
  const { available, enabled } = useSnow();
  const idle = useIdle(available && enabled);

  if (!available) return null;

  return (
    <div
      aria-hidden
      data-twinkle={enabled && idle ? "on" : "off"}
      className="string-lights fade-in pointer-events-none absolute inset-x-0 top-0 z-30 h-10 overflow-hidden"
    >
      <div className="light-wire absolute inset-x-0 top-0 h-5" />
      <div className="flex">
        {Array.from({ length: BULBS }, (_, index) => (
          <span key={index} className="relative h-10 w-12 shrink-0">
            <span className="light-cap absolute top-[11px] left-[21.5px] h-[5px] w-[5px] rounded-[1px]" />
            <span
              className={`light-bulb light-${COLORS[index % COLORS.length]} absolute top-[15px] left-[19px] h-[13px] w-[10px]`}
              style={{
                animationDelay: `${((index * 0.37) % 2.4).toFixed(2)}s`,
                animationDuration: `${1.8 + (index % 5) * 0.3}s`,
              }}
            />
          </span>
        ))}
      </div>
    </div>
  );
}
