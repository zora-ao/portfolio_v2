import { readPick } from "@/lib/music/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return Response.json(
      { pick: await readPick() },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
