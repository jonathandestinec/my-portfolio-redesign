import { connection } from "next/server";
import { proposalsConfigured } from "@/lib/proposals/db";
import { countIntroductions } from "@/lib/proposals/introductions";

/**
 * Two numbers for my Home screen widget: introductions in all, and sent. Open to
 * anyone with the address, so nothing else ever goes in here: no names, links or
 * visits. Kept for 30 seconds, so many requests don't each reach the database.
 */
export async function GET() {
  await connection();
  if (!proposalsConfigured()) return new Response("Not set up", { status: 503 });
  const { total, sent } = await countIntroductions();
  return Response.json(
    { total, sent },
    { headers: { "Cache-Control": "public, max-age=0, s-maxage=30", "X-Robots-Tag": "noindex, nofollow" } },
  );
}
