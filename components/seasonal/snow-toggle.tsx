"use client";

import { Snowflake } from "lucide-react";

import { useSnow } from "@/hooks/use-snow";
import { cn } from "@/lib/utils";

export default function SnowToggle() {
  const { available, enabled, toggle } = useSnow();
  if (!available) return null;

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={enabled ? "Turn seasonal effects off" : "Turn seasonal effects on"}
      title={enabled ? "Turn seasonal effects off" : "Turn seasonal effects on"}
      className={cn(
        "rounded-full p-2 transition-colors hover:text-foreground",
        enabled ? "text-foreground" : "text-muted-foreground"
      )}
    >
      <Snowflake
        aria-hidden
        className={cn(
          "h-4 w-4 transition-transform duration-500 motion-reduce:transition-none",
          enabled && "rotate-60"
        )}
      />
    </button>
  );
}
