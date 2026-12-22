import { Suspense } from "react";
import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { after, connection } from "next/server";
import { IntroductionView } from "@/components/proposals/IntroductionView";
import { Unavailable } from "@/components/proposals/Notice";
import { DEVICE_COOKIE, GATE_COOKIE, gateEnv, isOwnBrowser, isOwnDevice } from "@/lib/admin-gate";
import { workCatalog } from "@/lib/proposals/content";
import { proposalsConfigured } from "@/lib/proposals/db";
import { isAheadOfTime, isPreviewBot } from "@/lib/proposals/introduction-types";
import { getIntroductionByKey, introductionPath, recordIntroductionView } from "@/lib/proposals/introductions";
import { clientIp, ipHash } from "@/lib/proposals/security";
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
  const h = await headers();
  const agent = h.get("user-agent");
  const jar = await cookies();
  const env = gateEnv();
  const mine = isOwnBrowser(jar.get(GATE_COOKIE)?.value, env) || isOwnDevice(jar.get(DEVICE_COOKIE)?.value, env);
  if (row.sentAt && !mine && !isPreviewBot(agent) && !isAheadOfTime(h)) {
    after(() => recordIntroductionView(row.id, ipHash(clientIp(h)), agent));
  }

  const catalog = new Map(workCatalog().map((w) => [w.key, w]));
  const work = row.content.work.flatMap((w) => {
    const item = catalog.get(w.key);
    return item ? [{ ...w, item }] : [];
  });
  return (
    <IntroductionView
      business={row.business}
      content={row.content}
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
