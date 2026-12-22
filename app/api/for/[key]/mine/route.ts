import { NextResponse } from "next/server";
import { deviceCookie, deviceMark, gateEnv, ticketValid } from "@/lib/admin-gate";

/** The desk's "Open the page": remembers this device as mine, then shows the page. Without a good ticket it only shows the page. */
export async function POST(request: Request, ctx: RouteContext<"/api/for/[key]/mine">) {
  const { key } = await ctx.params;
  const ticket = await request.formData().then(
    (f) => f.get("ticket"),
    () => null,
  );
  // A relative address, so it stays on whichever host was asked.
  const res = new NextResponse(null, { status: 303, headers: { Location: `/for/${encodeURIComponent(key)}` } });
  const env = gateEnv();
  const mark = deviceMark(env);
  if (mark && typeof ticket === "string" && ticketValid(ticket, key, env)) {
    res.cookies.set(deviceCookie(mark, new URL(request.url).protocol === "https:"));
  }
  return res;
}
