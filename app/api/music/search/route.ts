import type { NextRequest } from "next/server";

import { searchTracks } from "@/lib/music/itunes";

export async function GET(request: NextRequest) {
  const term = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (term.length < 2) return Response.json({ kind: "results", tracks: [] });

  const tracks = await searchTracks(term);
  return Response.json(
    tracks ? { kind: "results", tracks } : { kind: "unavailable" }
  );
}
