import { cache, Suspense } from "react";
import type { Metadata } from "next";
import { after, connection } from "next/server";
import { IntroductionView } from "@/components/proposals/IntroductionView";
import { Unavailable } from "@/components/proposals/Notice";
import { ogSize } from "@/lib/og";
import { workCatalog } from "@/lib/proposals/content";
import { proposalsConfigured } from "@/lib/proposals/db";
import { introductionPreview } from "@/lib/proposals/introduction-preview";
import { fillCity } from "@/lib/proposals/introduction-types";
import { getIntroductionByKey, introductionPath, recordIntroductionView } from "@/lib/proposals/introductions";
import { clientVisit } from "@/lib/proposals/visits";
import { SITE_NAME } from "@/lib/seo";

// A private page per business: rendered per request, never cached or indexed.
export const instant = false;

type Props = { params: Promise<{ key: string }> };

/** Looked up once per request, for both the page and its preview. */
const findIntroduction = cache(async (key: string) => (proposalsConfigured() ? getIntroductionByKey(key) : null));

// The preview names the business and shows its card. Only someone with the link can ask for it.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const row = await findIntroduction((await params).key);
  const { title, description, image, url } = introductionPreview(row, row && introductionPath(row));
  return {
    title: { absolute: title },
    description,
    openGraph: { type: "website", siteName: SITE_NAME, title, description, url, images: [{ url: image, ...ogSize, alt: title }] },
    robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
    referrer: "no-referrer",
  };
}

async function ClientIntroduction({ params }: Props) {
  await connection(); // always per request, even when no cookie or header is read
  const row = await findIntroduction((await params).key);
  if (!row) return <Unavailable what="page" />;

  // Count it only once it's sent, and only when it's them: not me checking it, nor software loading it.
  const visit = row.sentAt ? await clientVisit() : null;
  if (visit) after(() => recordIntroductionView(row.id, visit.ipHash, visit.userAgent));

  const catalog = new Map(workCatalog().map((w) => [w.key, w]));
  const content = fillCity(row.content);
  const work = content.work.flatMap((w) => {
    const item = catalog.get(w.key);
    return item ? [{ ...w, item }] : [];
  });
  return (
    <IntroductionView
      business={row.business}
      content={content}
      work={work}
      logoUrl={row.content.logoKey ? `/api${introductionPath(row)}/logo` : null}
    />
  );
}

// Request-time content renders inside a boundary. Apps that draw link previews get the metadata first, in the head.
export default function Page(props: Props) {
  return (
    <Suspense fallback={null}>
      <ClientIntroduction {...props} />
    </Suspense>
  );
}
