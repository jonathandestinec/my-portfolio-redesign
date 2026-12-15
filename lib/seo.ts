import type { Metadata } from "next";

export const SITE_NAME = "Destine Jonathan";
export const SITE_TITLE = "Destine Jonathan — Full Stack Developer in Nigeria";
export const SITE_DESCRIPTION =
  "Destine Jonathan is a full stack developer in Nigeria who builds web apps and the automations behind them, with Next.js, Postgres and n8n. Remote friendly.";

/**
 * Title, description, canonical address and sharing tags for one page.
 * Pass the page's own path, so each page points search engines at itself.
 * `title` is the short page name; the layout adds " — Destine Jonathan".
 */
export function pageMeta({
  title,
  description,
  path,
}: {
  title?: string;
  description: string;
  path: string;
}): Metadata {
  const full = title ? `${title} — ${SITE_NAME}` : SITE_TITLE;
  return {
    ...(title ? { title } : { title: { absolute: SITE_TITLE } }),
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_NG",
      url: path,
      title: full,
      description,
    },
    twitter: { card: "summary_large_image", creator: "@destine0_", title: full, description },
  };
}
