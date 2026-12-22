import { rememberAndShow } from "@/lib/proposals/visits";

/** The desk's "Open": this device is mine, so its visits to the page aren't counted. */
export async function POST(request: Request, ctx: RouteContext<"/api/for/[key]/mine">) {
  return rememberAndShow(request, "/for", (await ctx.params).key);
}
