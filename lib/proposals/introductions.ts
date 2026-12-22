import "server-only";
import { randomBytes } from "node:crypto";
import { desc, eq, inArray, sql } from "drizzle-orm";
import { z } from "zod";
import { siteUrl } from "@/lib/site-url";
import { db, schema } from "./db";
import { getBusiness } from "./invoices";
import { CITIES, emptyIntroduction, fillCity, type IntroductionContent } from "./introduction-types";
import type { IntroductionRow } from "./schema";
import { readFile, saveFile } from "./storage";
import { newToken, proposalKey, slugify, tokenFromKey } from "./tokens";
import type { ProposalContent } from "./types";

const { introductions, introductionViews } = schema;
export type { IntroductionRow } from "./schema";

const t = (max: number) => z.string().max(max).default("");
const file = z
  .string()
  .regex(/^introductions\/[0-9a-f-]{36}\/[A-Za-z0-9._-]+$/)
  .nullable()
  .default(null);

const contentSchema = z.object({
  shortName: t(120),
  contactName: t(120),
  offers: t(300),
  where: t(200),
  foundOn: t(60),
  foundUrl: t(400),
  whatsapp: t(40),
  checkedOn: t(40),
  logoKey: file,
  markKey: file,
  cardKey: file,
  scene: z.enum(["river", "cake", "lake", "bench", "shop", "feast"]).default("river"),
  idea: t(400),
  opening: t(2000),
  noticed: z.array(z.object({ title: t(200), text: t(1000), seenIn: t(300), answer: t(500) })).max(8).default([]),
  proposal: t(400),
  steps: z.array(z.object({ title: t(200), text: t(1000) })).max(8).default([]),
  change: t(400),
  gains: z.array(z.string().max(300)).max(8).default([]),
  work: z.array(z.object({ key: z.string().max(120), note: t(500), kind: t(60) })).max(4).default([]),
  about: t(2000),
  closing: t(1000),
  basedIn: z.enum(CITIES).default("Abuja"),
  replyTo: t(40),
  message: t(2000),
});

export const parseIntroduction = (input: unknown): IntroductionContent => contentSchema.parse(input);

const up = (r: IntroductionRow): IntroductionRow => ({ ...r, content: { ...emptyIntroduction(), ...r.content } });
const isId = (id: string) => /^[0-9a-f-]{36}$/.test(id);

export type IntroductionListItem = IntroductionRow & { views: number; lastViewedAt: Date | null };

const stats = {
  introductionId: introductionViews.introductionId,
  views: sql<number>`count(*)::int`,
  last: sql<string | null>`max(${introductionViews.viewedAt})`,
};

async function withViews(rows: IntroductionRow[]): Promise<IntroductionListItem[]> {
  if (!rows.length) return [];
  const counted = await db()
    .select(stats)
    .from(introductionViews)
    .where(inArray(introductionViews.introductionId, rows.map((r) => r.id)))
    .groupBy(introductionViews.introductionId);
  const byId = new Map(counted.map((s) => [s.introductionId, s]));
  return rows.map((r) => {
    const s = byId.get(r.id);
    return { ...r, views: s?.views ?? 0, lastViewedAt: s?.last ? new Date(s.last) : null };
  });
}

export async function listIntroductions(): Promise<IntroductionListItem[]> {
  return withViews((await db().select().from(introductions).orderBy(desc(introductions.updatedAt))).map(up));
}

export async function getIntroduction(id: string): Promise<IntroductionListItem | null> {
  if (!isId(id)) return null;
  const rows = await db().select().from(introductions).where(eq(introductions.id, id));
  return (await withViews(rows.map(up)))[0] ?? null;
}

/** How many introductions there are, and how many were marked as sent. */
export async function countIntroductions(): Promise<{ total: number; sent: number }> {
  const [row] = await db()
    .select({ total: sql<number>`count(*)::int`, sent: sql<number>`count(${introductions.sentAt})::int` })
    .from(introductions);
  return row;
}

/** The page a business opens. The random part of the link is the only way in. */
export async function getIntroductionByKey(key: string): Promise<IntroductionRow | null> {
  const token = tokenFromKey(key);
  if (!token) return null;
  const [row] = await db().select().from(introductions).where(eq(introductions.token, token));
  return row ? up(row) : null;
}

export async function createIntroduction(): Promise<string> {
  const { phone } = await getBusiness();
  const [row] = await db()
    .insert(introductions)
    .values({ slug: slugify(""), token: newToken(), content: { ...emptyIntroduction(), replyTo: phone } })
    .returning({ id: introductions.id });
  return row.id;
}

export async function saveIntroduction(id: string, business: string, content: IntroductionContent): Promise<void> {
  await db()
    .update(introductions)
    .set({ business, content, slug: slugify(content.shortName || business), updatedAt: new Date() })
    .where(eq(introductions.id, id));
}

export async function setIntroductionSent(id: string, sent: boolean): Promise<void> {
  await db().update(introductions).set({ sentAt: sent ? new Date() : null, updatedAt: new Date() }).where(eq(introductions.id, id));
}

export async function deleteIntroduction(id: string): Promise<void> {
  await db().delete(introductions).where(eq(introductions.id, id));
}

export async function linkIntroduction(id: string, proposalId: string): Promise<void> {
  await db().update(introductions).set({ proposalId, updatedAt: new Date() }).where(eq(introductions.id, id));
}

export async function recordIntroductionView(id: string, ipHash: string | null, userAgent: string | null): Promise<void> {
  await db().insert(introductionViews).values({ introductionId: id, ipHash, userAgent: userAgent?.slice(0, 400) ?? null });
}

export const introductionPath = (r: Pick<IntroductionRow, "slug" | "token">) => `/for/${proposalKey(r.slug, r.token)}`;
export const introductionUrl = (r: Pick<IntroductionRow, "slug" | "token">) => `${siteUrl()}${introductionPath(r)}`;

/**
 * What a proposal starts with when made from an introduction. Your findings go
 * where the client's own words belong, marked so they get replaced after you've
 * spoken.
 */
export function seedFromIntroduction(r: Pick<IntroductionRow, "business" | "content">): Partial<ProposalContent> {
  const c = fillCity(r.content);
  const found = c.noticed.filter((n) => n.title.trim()).map((n) => [n.title.trim(), n.text.trim()].filter(Boolean).join(": "));
  return {
    clientName: r.business.trim(),
    contactName: c.contactName.trim(),
    brief: found.length ? ["[From my research. Replace with their own words.]", ...found].join("\n\n") : "",
    work: c.work.map((w) => ({ key: w.key, note: w.note })),
  };
}

/** Copies their logo to the new proposal, which keeps its own files. */
export async function copyLogoToProposal(logoKey: string | null, proposalId: string): Promise<string | null> {
  const f = logoKey ? await readFile(logoKey) : null;
  if (!f) return null;
  const ext = logoKey!.slice(logoKey!.lastIndexOf(".") + 1);
  return saveFile(`proposals/${proposalId}/logo-${randomBytes(6).toString("hex")}.${ext}`, f.body, f.contentType);
}
