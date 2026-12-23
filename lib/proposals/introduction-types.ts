/**
 * An introduction: first contact with a business you haven't spoken to yet.
 * It holds the research, the page they get and the message that goes with it.
 * Once they reply, it turns into a proposal.
 */

export const SCENES = [
  { value: "river", label: "River (follows their time of day)" },
  { value: "cake", label: "Cake on an island" },
  { value: "lake", label: "Cakes by a lake" },
  { value: "bench", label: "Cakes on a bench, with order cards" },
  { value: "shop", label: "Cake shop by a river" },
  { value: "feast", label: "Food under a canopy, with a scooter" },
  { value: "hall", label: "Event hall, the day before" },
  { value: "gifts", label: "Gift list, with a gift for each name" },
  { value: "class", label: "Cake class, with a board and a phone filming" },
  { value: "table", label: "Evening table under a thatched hut, with friends arriving" },
] as const;
export type IntroScene = (typeof SCENES)[number]["value"];
export const SCENE_VALUES = SCENES.map((s) => s.value);

/** Where I say I'm based. Abuja is home; Benin City is for businesses there. */
export const CITIES = ["Abuja", "Benin City"] as const;
export type City = (typeof CITIES)[number];

/** One thing seen as a customer. `seenIn` and `answer` are notes for the desk; the client never sees them. */
export type Noticed = { title: string; text: string; seenIn: string; answer: string };
export type IntroStep = { title: string; text: string };
/** `kind` says honestly what the project was: "Client project", "Training project". */
export type IntroWork = { key: string; note: string; kind: string };

export const FILE_KINDS = ["logo", "mark", "card"] as const;
export type IntroFile = (typeof FILE_KINDS)[number];
/** Where a picture's storage key sits in the content. */
export const fileKey = (kind: IntroFile) => `${kind}Key` as const;

export type IntroductionContent = {
  /** How they'd say their own name in a sentence: "Acme" for "Acme Foods by Ada". */
  shortName: string;
  contactName: string;
  offers: string;
  where: string;
  /** Where you found them, e.g. "Instagram", and the address of that page. */
  foundOn: string;
  foundUrl: string;
  whatsapp: string;
  checkedOn: string;
  logoKey: string | null;
  /** A simpler version of the logo for small sizes. Optional. */
  markKey: string | null;
  /** The picture sent on WhatsApp. */
  cardKey: string | null;
  scene: IntroScene;
  idea: string;
  opening: string;
  noticed: Noticed[];
  proposal: string;
  steps: IntroStep[];
  change: string;
  gains: string[];
  work: IntroWork[];
  about: string;
  closing: string;
  /** The city that MY_CITY becomes, chosen per business. */
  basedIn: City;
  /** Your own WhatsApp number: where the button on their page goes. */
  replyTo: string;
  /** The text sent under the card. PAGE_LINK becomes the real link when copied. */
  message: string;
};

export const PAGE_LINK = "[page link]";
/** Type this anywhere in the words, and it becomes the city chosen for that business. */
export const MY_CITY = "[my city]";

/** The words as they go out: every MY_CITY replaced. Words that name a city themselves are left alone. */
export function fillCity(c: IntroductionContent): IntroductionContent {
  const fill = (v: unknown): unknown =>
    typeof v === "string"
      ? v.replaceAll(MY_CITY, c.basedIn)
      : Array.isArray(v)
        ? v.map(fill)
        : v && typeof v === "object"
          ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fill(x)]))
          : v;
  return fill(c) as IntroductionContent;
}

export const emptyIntroduction = (): IntroductionContent => ({
  shortName: "",
  contactName: "",
  offers: "",
  where: "",
  foundOn: "Instagram",
  foundUrl: "",
  whatsapp: "",
  checkedOn: "",
  logoKey: null,
  markKey: null,
  cardKey: null,
  scene: "river",
  idea: "",
  opening: "",
  noticed: [],
  proposal: "",
  steps: [],
  change: "The same customers, with less back and forth.",
  gains: [],
  work: [],
  about: "I’m a full-stack developer. I start with how a business really runs, then build only what it needs.",
  closing: "Send me a message whenever it suits you. Tell me how things run today and what you’d change, and we’ll take it from there.",
  basedIn: "Abuja",
  replyTo: "",
  message: `Hello. I’m Destine, a developer in ${MY_CITY}. I put together an idea for your business.\n\nIt’s all here: ${PAGE_LINK}\n\nIf it interests you, message me whenever it suits you.`,
});

/** A phone number as wa.me wants it: country code first, digits only. Local 0-numbers are Nigerian. Null when it can't be one. */
export function waNumber(phone: string): string | null {
  const intl = phone.trim().startsWith("+");
  let d = phone.replace(/\D/g, "");
  if (!intl && d.startsWith("00")) d = d.slice(2);
  else if (!intl && d.startsWith("0")) d = d.length === 11 ? `234${d.slice(1)}` : "";
  return d.length >= 10 && d.length <= 15 ? d : null;
}

export function replyLink(c: Pick<IntroductionContent, "replyTo" | "shortName">): string | null {
  const n = waNumber(c.replyTo);
  if (!n) return null;
  const name = c.shortName.trim();
  return `https://wa.me/${n}?text=${encodeURIComponent(`Hi Destine, I read your idea${name ? ` for ${name}` : ""}.`)}`;
}

/** Only web addresses become links, whatever was typed. */
export function webUrl(raw: string): string | null {
  try {
    const u = new URL(raw.trim());
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : null;
  } catch {
    return null;
  }
}

/** "Instagram page", or just "website": how their page names the place I looked. */
export function foundPage(foundOn: string): string {
  const found = foundOn.trim();
  return /website$/i.test(found) ? found : [found, "page"].filter(Boolean).join(" ");
}

/** "Instagram, acmefoods" from the page's address. */
export function foundLabel(c: Pick<IntroductionContent, "foundOn" | "foundUrl">): string {
  const url = webUrl(c.foundUrl);
  const handle = url ? new URL(url).pathname.split("/").filter(Boolean)[0] : "";
  return [c.foundOn.trim(), handle].filter(Boolean).join(", ");
}

/** What is still missing before it's worth sending. */
export function introductionGaps(business: string, c: IntroductionContent): string[] {
  const out: string[] = [];
  if (!business.trim()) out.push("The business name");
  if (!c.logoKey) out.push("Their logo");
  if (!c.cardKey) out.push("The photo card");
  if (!c.idea.trim()) out.push("The idea, in one sentence");
  if (!c.noticed.some((n) => n.title.trim())) out.push("What you noticed");
  if (!c.steps.some((s) => s.title.trim())) out.push("What you’d propose");
  if (!waNumber(c.replyTo)) out.push("Your WhatsApp number, for the button on their page");
  if (!c.message.includes(PAGE_LINK)) out.push(`${PAGE_LINK} in the message, so the link goes with it`);
  return out;
}

export type IntroStatus = "draft" | "sent" | "opened" | "proposal";
export const INTRO_STATUS_LABEL: Record<IntroStatus, string> = {
  draft: "Not sent",
  sent: "Sent",
  opened: "Opened",
  proposal: "Proposal",
};

export function introStatus(r: { sentAt: Date | null; proposalId: string | null }, views: number): IntroStatus {
  if (r.proposalId) return "proposal";
  if (!r.sentAt) return "draft";
  return views > 0 ? "opened" : "sent";
}

/**
 * Fetches made by software, not a person: link previews (WhatsApp included), scripts and
 * assistants, and Google's read-aloud, which loads a page again right after someone opens it.
 * Browsers all start with "Mozilla/" (Opera Mini with "Opera/"); fetchers posing as one say "compatible;".
 */
export function isPreviewBot(userAgent: string | null): boolean {
  if (!userAgent || !/^(Mozilla|Opera)\//.test(userAgent)) return true;
  return /compatible;|bot\b|crawler|spider|facebookexternalhit|preview|slack|telegram|discord|headless/i.test(userAgent);
}

/** The browser is loading the page in case it's wanted. Nobody has seen it. */
export function isAheadOfTime(h: Headers): boolean {
  return /prefetch|prerender|preview/i.test([h.get("sec-purpose"), h.get("purpose"), h.get("x-purpose")].join(" "));
}
