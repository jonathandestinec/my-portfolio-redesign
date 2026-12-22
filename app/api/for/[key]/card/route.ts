import { proposalsConfigured } from "@/lib/proposals/db";
import { fileResponse, notFound, PRIVATE_HEADERS } from "@/lib/proposals/http";
import { PLAIN_SHARE_IMAGE } from "@/lib/proposals/introduction-preview";
import { getIntroductionByKey } from "@/lib/proposals/introductions";
import { shareCard } from "@/lib/proposals/share-card";
import { readFile } from "@/lib/proposals/storage";

/** Their photo card as the link's preview picture, for whoever has the link to the page. Fetching it isn't a visit. */
export async function GET(_req: Request, ctx: RouteContext<"/api/for/[key]/card">) {
  if (!proposalsConfigured()) return notFound();
  const row = await getIntroductionByKey((await ctx.params).key);
  if (!row) return notFound();
  try {
    const file = row.content.cardKey ? await readFile(row.content.cardKey) : null;
    if (file) return fileResponse({ body: await shareCard(file.body), contentType: "image/jpeg" });
  } catch (error) {
    console.error("Introduction card can't be shown as a preview", error);
  }
  // No card, or one that can't be read: the site's own picture, never a broken one.
  return new Response(null, { status: 302, headers: { ...PRIVATE_HEADERS, Location: PLAIN_SHARE_IMAGE } });
}
