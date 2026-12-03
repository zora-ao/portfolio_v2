"use client";

import dynamic from "next/dynamic";

import { useSnow } from "@/hooks/use-snow";

const Snowfall = dynamic(() => import("@/components/seasonal/snowfall"), {
  ssr: false,
});

export default function SnowLayer() {
  const { enabled } = useSnow();
  return enabled ? <Snowfall /> : null;
}
