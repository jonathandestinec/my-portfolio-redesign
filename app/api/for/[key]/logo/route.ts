import { fileResponse, notFound } from "@/lib/proposals/http";
import { getIntroductionByKey } from "@/lib/proposals/introductions";
import { proposalsConfigured } from "@/lib/proposals/db";
import { readFile } from "@/lib/proposals/storage";

/** Their logo, for whoever has the link to the page. */
export async function GET(_req: Request, ctx: RouteContext<"/api/for/[key]/logo">) {
  if (!proposalsConfigured()) return notFound();
  const row = await getIntroductionByKey((await ctx.params).key);
  const file = row?.content.logoKey ? await readFile(row.content.logoKey) : null;
  return file ? fileResponse(file) : notFound();
}
