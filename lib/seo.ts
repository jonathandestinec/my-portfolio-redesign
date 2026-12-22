import type { Metadata } from "next";

export const SITE_NAME = "Destine Jonathan";
export const SITE_TITLE = "Destine Jonathan — Full Stack Developer in Nigeria";
export const SITE_DESCRIPTION =
  "Destine Jonathan is a full stack developer in Nigeria who builds web apps and the automations behind them, with Next.js, Postgres and n8n. Remote friendly.";

/** Personal line, never reworded (docs/style-guide.md). In two lines, as the link preview sets it. */
export const PERSONAL_LINE = ["I build full stack applications", "and the automations behind them"] as const;

/** The site's own link preview picture (app/opengraph-image.tsx), for every page without one of its own. */
export const SHARE_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${SITE_NAME}, beside Spark, a winking pixel sticker. ${PERSONAL_LINE.join(" ")}.`,
} as const;

/**
 * Title, description, canonical address and sharing tags for one page.
 * Pass the page's own path, so each page points search engines at itself.
 * `title` is the short page name; the layout adds " — Destine Jonathan".
 * A page with an `opengraph-image.tsx` beside it passes `ownImage`: an image named here would win over that file.
 */
export function pageMeta({
  title,
  description,
  path,
  ownImage = false,
}: {
  title?: string;
  description: string;
  path: string;
  ownImage?: boolean;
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
      ...(ownImage ? {} : { images: [SHARE_IMAGE] }),
    },
    twitter: { card: "summary_large_image", creator: "@destine0_", title: full, description },
  };
}
