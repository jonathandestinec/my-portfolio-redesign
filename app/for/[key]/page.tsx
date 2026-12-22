import { Suspense } from "react";
import type { Metadata } from "next";
import { after, connection } from "next/server";
import { IntroductionView } from "@/components/proposals/IntroductionView";
import { Unavailable } from "@/components/proposals/Notice";
import { workCatalog } from "@/lib/proposals/content";
import { proposalsConfigured } from "@/lib/proposals/db";
import { fillCity } from "@/lib/proposals/introduction-types";
import { getIntroductionByKey, introductionPath, recordIntroductionView } from "@/lib/proposals/introductions";
import { clientVisit } from "@/lib/proposals/visits";
import { SITE_NAME } from "@/lib/seo";

// A private page per business: rendered per request, never cached or indexed.
export const instant = false;

// No business name here: this is also what a link preview shows.
const title = `An idea for you, from ${SITE_NAME}`;
const description = "Made for one business. Have a look when it suits you.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  openGraph: { type: "website", siteName: SITE_NAME, title, description, images: ["/opengraph-image"] },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  referrer: "no-referrer",
};

type Props = { params: Promise<{ key: string }> };

async function ClientIntroduction({ params }: Props) {
  await connection(); // always per request, even when no cookie or header is read
  if (!proposalsConfigured()) return <Unavailable what="page" />;
  const { key } = await params;
  const row = await getIntroductionByKey(key);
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

// Request-time content renders inside a boundary so the (static) metadata never waits on it.
export default function Page(props: Props) {
  return (
    <Suspense fallback={null}>
      <ClientIntroduction {...props} />
    </Suspense>
  );
}
