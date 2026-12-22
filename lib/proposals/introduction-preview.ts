import { SITE_NAME } from "@/lib/seo";
import type { IntroductionContent } from "./introduction-types";

export type IntroductionPreview = { title: string; description: string; image: string; url?: string };

/** The site's own share picture, for an introduction with no card yet. */
export const PLAIN_SHARE_IMAGE = "/opengraph-image";

/**
 * What WhatsApp and other apps show when an introduction's link is shared: the business's own card,
 * and its name. The research stays on the page. A new card gets a new address (`v`), so the old
 * picture isn't kept.
 */
export function introductionPreview(
  row: { business: string; content: Pick<IntroductionContent, "shortName" | "cardKey"> } | null,
  path: string | null,
): IntroductionPreview {
  const name = row?.content.shortName.trim() || row?.business.trim() || "";
  const version = row?.content.cardKey?.match(/([A-Za-z0-9]+)\.[a-z]+$/)?.[1];
  return {
    title: `An idea for ${name || "you"}, from ${SITE_NAME}`,
    description: `Made for ${name || "one business"}. Have a look when it suits you.`,
    image: path && version ? `/api${path}/card?v=${version}` : PLAIN_SHARE_IMAGE,
    url: path ?? undefined,
  };
}
