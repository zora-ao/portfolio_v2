"use client";

import dynamic from "next/dynamic";

import { useIdle } from "@/hooks/use-idle";
import { useSnow } from "@/hooks/use-snow";

const Snowfall = dynamic(() => import("@/components/seasonal/snowfall"), {
  ssr: false,
});

export default function SnowLayer() {
  const { snowing } = useSnow();
  const idle = useIdle(snowing);
  return snowing && idle ? <Snowfall /> : null;
}
