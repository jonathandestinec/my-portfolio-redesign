import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Gate in front of the admin panel (Keystatic, which always lives at
 * /keystatic and /api/keystatic) and the proposals admin (/desk, /api/desk).
 * Visitors get the site's normal 404 there.
 * Visiting the private entry address (ADMIN_ENTRY_PATH, set only in Vercel)
 * stores ADMIN_GATE_TOKEN in an httpOnly cookie and opens the panel. Saving
 * still needs the owner's GitHub sign-in with write access to the repo.
 */

export const GATE_COOKIE = "__studio";
export const GATE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

/** Remembers one of my own devices after the gate cookie has run out. It only stops my visits being counted: it opens nothing. */
export const DEVICE_COOKIE = "__mine";
export const DEVICE_MAX_AGE = 60 * 60 * 24 * 400; // the longest browsers allow
const TICKET_MS = 24 * 60 * 60 * 1000;

export type GateEnv = {
  entryPath?: string;
  token?: string;
  /** In `next dev` the panel edits local files and is open without the gate. */
  dev?: boolean;
};

export type GateDecision =
  | { kind: "pass" }
  | { kind: "enter"; token: string }
  | { kind: "admin" }
  | { kind: "not-found" };

const ADMIN_PREFIXES = ["/keystatic", "/api/keystatic", "/desk", "/api/desk"];

export function isAdminPath(pathname: string): boolean {
  return ADMIN_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/** Client proposal, invoice and introduction pages and their files: public to whoever has the link, but never indexed or cached. */
export function isProposalPath(pathname: string): boolean {
  return ["/p/", "/api/p/", "/i/", "/api/i/", "/for/", "/api/for/"].some((p) => pathname.startsWith(p));
}

/** The gate is on only with a real entry path and a long random token. */
export function gateEnabled(env: GateEnv): env is GateEnv & { entryPath: string; token: string } {
  return (
    typeof env.entryPath === "string" &&
    /^\/[A-Za-z0-9_-]{8,}$/.test(env.entryPath) &&
    typeof env.token === "string" &&
    env.token.length >= 32
  );
}

function sameToken(a: string | undefined, b: string): boolean {
  if (!a) return false;
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Whether this browser has been through the gate: the owner's own, so their visits aren't counted as a client's. */
export function isOwnBrowser(cookie: string | undefined, env: GateEnv): boolean {
  return gateEnabled(env) && sameToken(cookie, env.token);
}

const keyed = (token: string, what: string) => createHmac("sha256", token).update(what).digest("base64url");

/** What DEVICE_COOKIE holds: made from the gate token, but the token can't be worked out from it. */
export function deviceMark(env: GateEnv): string | null {
  return gateEnabled(env) ? keyed(env.token, "own-device") : null;
}

export function isOwnDevice(cookie: string | undefined, env: GateEnv): boolean {
  const mark = deviceMark(env);
  return mark !== null && sameToken(cookie, mark);
}

/** Sent by the desk's "Open the page", so a device is recognised even when the desk is open on another address. */
export function openTicket(key: string, env: GateEnv, now = Date.now()): string | null {
  if (!gateEnabled(env)) return null;
  const until = now + TICKET_MS;
  return `${until}.${keyed(env.token, `open:${key}:${until}`)}`;
}

export function ticketValid(ticket: string | null, key: string, env: GateEnv, now = Date.now()): boolean {
  const [, until, sig] = /^(\d{13})\.([\w-]+)$/.exec(ticket ?? "") ?? [];
  return Boolean(until) && gateEnabled(env) && Number(until) > now && sameToken(sig, keyed(env.token, `open:${key}:${until}`));
}

export function gateEnv(): GateEnv {
  return { entryPath: process.env.ADMIN_ENTRY_PATH, token: process.env.ADMIN_GATE_TOKEN };
}

/** How the device cookie is stored, wherever it is set. */
export function deviceCookie(value: string, secure: boolean) {
  return { name: DEVICE_COOKIE, value, httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: DEVICE_MAX_AGE } as const;
}

export function decide(pathname: string, cookie: string | undefined, env: GateEnv): GateDecision {
  const enabled = gateEnabled(env);
  if (enabled && pathname === env.entryPath) return { kind: "enter", token: env.token };
  if (!isAdminPath(pathname)) return { kind: "pass" };
  if (enabled) return sameToken(cookie, env.token) ? { kind: "admin" } : { kind: "not-found" };
  return env.dev ? { kind: "admin" } : { kind: "not-found" };
}
