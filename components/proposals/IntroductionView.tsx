import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { FooterSticker, HeroSticker } from "@/components/hero/HeroSticker";
import { PixelScene } from "@/components/hero/PixelScene";
import { StillScene } from "@/components/hero/StillScene";
import { Wordmark } from "@/components/layout/Wordmark";
import { BENCH } from "@/lib/pixel/bench";
import { CAKE } from "@/lib/pixel/cake";
import { FEAST } from "@/lib/pixel/feast";
import { LAKE } from "@/lib/pixel/lake";
import { SHOP } from "@/lib/pixel/shop";
import type { Still } from "@/lib/pixel/still";
import { paragraphs } from "@/lib/proposals/blocks";
import { replyLink, type IntroductionContent, type IntroScene, type IntroWork } from "@/lib/proposals/introduction-types";
import type { CatalogItem } from "@/lib/proposals/snapshot";
import { SITE_NAME } from "@/lib/seo";

const ext = { target: "_blank", rel: "noreferrer" } as const;
const STILLS: Partial<Record<IntroScene, Still>> = { cake: CAKE, lake: LAKE, bench: BENCH, shop: SHOP, feast: FEAST };
const COUNT = ["", "One project", "Two projects", "Three projects", "Four projects"];

function Section({ id, title, sub, children }: { id: string; title: string; sub?: string; children: ReactNode }) {
  return (
    <section id={id} className="section col" aria-labelledby={`${id}-title`}>
      <div className="section__head">
        <h2 id={`${id}-title`} className="section__title">
          {title}
        </h2>
        {sub ? <p className="section__sub">{sub}</p> : null}
      </div>
      {children}
    </section>
  );
}

function Points({ items, numbered }: { items: { title: string; text: string }[]; numbered?: boolean }) {
  return (
    <ol className="list">
      {items.map((it, i) => (
        <li key={it.title} className="intro-point">
          {numbered ? (
            <span className="intro-point__n" aria-hidden="true">
              {i + 1}
            </span>
          ) : null}
          <div className="flex flex-col gap-1">
            <h3 className="section__title">{it.title}</h3>
            {it.text ? <p className="section__sub">{it.text}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

/** What a business sees when it opens its link: a first hello, an idea, and an easy way to reply. */
export function IntroductionView({
  business,
  content: c,
  work,
  logoUrl,
}: {
  business: string;
  content: IntroductionContent;
  work: (IntroWork & { item: CatalogItem })[];
  logoUrl: string | null;
}) {
  const name = c.shortName.trim() || business.trim() || "you";
  const noticed = c.noticed.filter((n) => n.title.trim());
  const steps = c.steps.filter((s) => s.title.trim());
  const gains = c.gains.filter((g) => g.trim());
  const reply = replyLink(c);
  const still = STILLS[c.scene];

  return (
    <main id="content" className="pp">
      <header className="col pp-head intro-head">
        <div className="pp-brands">
          <Wordmark />
          {logoUrl ? (
            <>
              <span className="pp-x" aria-hidden="true">
                ×
              </span>
              <span className="intro-logo">
                {/* Served from private storage through the page's own route; not optimised by next/image on purpose. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logoUrl} alt={`${business} logo`} />
              </span>
            </>
          ) : null}
          <span className="intro-note" aria-hidden="true">
            <svg width="26" height="21" viewBox="0 0 34 28" fill="none">
              <path d="M33 24C20 26 8 19 4 4" />
              <path d="M0.5 10.5 3.6 3.4 10.5 7" />
            </svg>
            <span>
              made for
              <br />
              you :)
            </span>
          </span>
        </div>
        {still ? <StillScene scene={still} /> : <PixelScene />}
        <div className="lead">
          <h1>
            <span className="hl">Hi{c.contactName.trim() ? ` ${c.contactName.trim()}` : ""}.</span>
            <HeroSticker avatar="pixels/crown" />
          </h1>
          {c.idea.trim() ? <p>{c.idea}</p> : null}
        </div>
        {paragraphs(c.opening).map((p) => (
          <p key={p} className="m-0 text-pretty">
            {p}
          </p>
        ))}
      </header>

      {noticed.length ? (
        <Section id="noticed" title="What I noticed" sub={`From your ${c.foundOn.trim() ? `${c.foundOn.trim()} ` : ""}page, looking as a customer.`}>
          <Points items={noticed} />
          <p className="section__sub">You know your business best. If I read any of this wrong, I’d like to hear it.</p>
        </Section>
      ) : null}

      {steps.length ? (
        <Section id="idea" title="What I’d propose" sub={c.proposal}>
          <Points items={steps} numbered />
        </Section>
      ) : null}

      {gains.length ? (
        <Section id="gains" title="What changes for you" sub={c.change}>
          <ul className="features">
            {gains.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </Section>
      ) : null}

      {work.length ? (
        <Section id="work" title="Similar work" sub={`${COUNT[work.length] ?? "Projects"} close to what you’d need.`}>
          <div className="cards">
            {work.map(({ item, note, kind }) => {
              const href = item.caseStudyUrl ?? item.liveUrl;
              const body = (
                <>
                  {item.cover ? (
                    <span className="card__art block">
                      <Image
                        src={item.cover.src}
                        alt={item.cover.alt}
                        width={1600}
                        height={1000}
                        sizes="(max-width: 647px) calc(100vw - 48px), 600px"
                        className="block h-auto w-full"
                      />
                    </span>
                  ) : null}
                  <span className="intro-work">
                    <span className="intro-work__head">
                      <span className="medium">{item.name}</span>
                      {kind ? <span className="muted">{kind}</span> : null}
                    </span>
                    <span className="muted text-pretty">{note || item.summary}</span>
                  </span>
                </>
              );
              return href ? (
                <a key={item.key} href={href} className="card block" {...ext}>
                  {body}
                </a>
              ) : (
                <div key={item.key} className="card">
                  {body}
                </div>
              );
            })}
          </div>
        </Section>
      ) : null}

      {c.about.trim() ? (
        <Section id="me" title="Who you’d work with" sub="Me, from the first conversation to the day it goes live.">
          {paragraphs(c.about).map((p) => (
            <p key={p} className="m-0 text-pretty">
              {p}
            </p>
          ))}
        </Section>
      ) : null}

      <section className="section col" aria-labelledby="talk-title">
        <div className="lead">
          <h2 id="talk-title" className="intro-talk hl">
            If it interests you, let’s talk.
          </h2>
        </div>
        {c.closing.trim() ? <p className="section__sub">{c.closing}</p> : null}
        <div className="actions">
          {reply ? (
            <a href={reply} className="button intro-reply" {...ext}>
              Message me on WhatsApp
            </a>
          ) : null}
          <Link href="/" className="text-link" {...ext}>
            See my portfolio
          </Link>
        </div>
      </section>

      <footer className="col intro-foot">
        <div className="intro-foot__line">
          <FooterSticker avatar="pixels/spark" />
          <span className="medium">{SITE_NAME}</span>
          {/* My own line, word for word. */}
          <span className="muted">I build full stack applications and the automations behind them.</span>
          <span className="muted">Made only for {name}. This page isn’t listed anywhere.</span>
        </div>
      </footer>
    </main>
  );
}
