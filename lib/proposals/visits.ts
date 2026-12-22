import "server-only";
import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import { DEVICE_COOKIE, deviceCookie, deviceMark, GATE_COOKIE, gateEnv, isOwnBrowser, isOwnDevice, openTicket, ticketValid } from "@/lib/admin-gate";
import { isAheadOfTime, isPreviewBot } from "./introduction-types";
import { clientIp, ipHash } from "./security";

export type Visit = { ipHash: string | null; userAgent: string | null };

/** This request as a client's visit to note down, or null when it's me checking the page, or software loading it. */
export async function clientVisit(): Promise<Visit | null> {
  const [h, jar] = await Promise.all([headers(), cookies()]);
  const env = gateEnv();
  const userAgent = h.get("user-agent");
  const mine = isOwnBrowser(jar.get(GATE_COOKIE)?.value, env) || isOwnDevice(jar.get(DEVICE_COOKIE)?.value, env);
  return mine || isPreviewBot(userAgent) || isAheadOfTime(h) ? null : { ipHash: ipHash(clientIp(h)), userAgent };
}

/** What the desk needs to open a client's page (`/p/…` or `/for/…`) as me: see OpenPage. */
export function openAsMe(url: string): { action: string; ticket: string } {
  const { origin, pathname } = new URL(url);
  return { action: `${origin}/api${pathname}/mine`, ticket: openTicket(pathname.split("/").at(-1)!, gateEnv()) ?? "" };
}

/** Remembers this device as mine, then shows the page. Without a good ticket it only shows the page. */
export async function rememberAndShow(request: Request, base: "/p" | "/for", key: string): Promise<NextResponse> {
  const ticket = await request.formData().then(
    (f) => f.get("ticket"),
    () => null,
  );
  // A relative address, so it stays on whichever host was asked.
  const res = new NextResponse(null, { status: 303, headers: { Location: `${base}/${encodeURIComponent(key)}` } });
  const env = gateEnv();
  const mark = deviceMark(env);
  if (mark && typeof ticket === "string" && ticketValid(ticket, key, env)) {
    res.cookies.set(deviceCookie(mark, new URL(request.url).protocol === "https:"));
  }
  return res;
}
