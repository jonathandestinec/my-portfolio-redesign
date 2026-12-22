import type { Metadata } from "next";
import Link from "next/link";
import { AchievementList, EducationList, RoleList } from "@/components/blocks/Entries";
import { Bleed, Section } from "@/components/blocks/Section";
import { PostRows } from "@/components/blog/PostRow";
import { Cta } from "@/components/cta/Actions";
import { ContribGrid } from "@/components/github/ContribGrid";
import { HeroSticker } from "@/components/hero/HeroSticker";
import { PixelHeader } from "@/components/hero/PixelHeader";
import { Intro, Lead } from "@/components/hero/Lead";
import { SiteShell } from "@/components/layout/SiteShell";
import { StackGrid } from "@/components/stack/StackGrid";
import { WorkCarousel } from "@/components/work/WorkCarousel";
import { achievements, education, experience } from "@/content/experience";
import { site } from "@/content/site";
import { stack } from "@/content/stack";
import { heroStatements, homeSlides } from "@/lib/content";
import { getContributions } from "@/lib/github-cached";
import { getAllPosts } from "@/lib/posts";
import { SITE_DESCRIPTION, pageMeta } from "@/lib/seo";
import { CANONICAL_URL } from "@/lib/site-url";

export const metadata: Metadata = pageMeta({ description: SITE_DESCRIPTION, path: "/", ownImage: true });

/** Tells search engines who the site belongs to (schema.org Person and WebSite). */
function personJsonLd() {
  const url = CANONICAL_URL;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${url}/#person`,
        name: "Destine Jonathan",
        alternateName: "Destine",
        jobTitle: "Full Stack Developer",
        description: SITE_DESCRIPTION,
        url,
        email: `mailto:${site.email}`,
        address: { "@type": "PostalAddress", addressCountry: "NG" },
        sameAs: Object.values(site.socials),
        knowsAbout: ["Full stack development", "Next.js", "React", "TypeScript", "PostgreSQL", "n8n", "Automation"],
      },
      {
        "@type": "WebSite",
        "@id": `${url}/#website`,
        name: "Destine Jonathan",
        url,
        publisher: { "@id": `${url}/#person` },
      },
    ],
  };
}

export default async function Home() {
  const [cal, posts] = await Promise.all([getContributions(), getAllPosts()]);

  return (
    <SiteShell current="/">
      <script
        type="application/ld+json"
        // JSON.stringify output, with "<" escaped so it can't close the tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd()).replace(/</g, "\\u003c") }}
      />
      <Intro narrow>
        <PixelHeader status={site.hero.caption} saver={site.saver} />
        <Lead
          title={
            <>
              {site.hero.lead}
              <HeroSticker />
            </>
          }
          statements={heroStatements()}
        >
          <Cta />
        </Lead>
      </Intro>

      <Bleed id="works" label="Works">
        <WorkCarousel slides={homeSlides()} />
      </Bleed>
      <p className="col -mt-2" data-reveal>
        <Link href="/works" className="text-link">
          All works, pet projects &amp; experiments →
        </Link>
      </p>

      <Section
        id="experience"
        title="Experience"
        label
        more={{ href: "/experience", label: "More on my experience" }}
      >
        <RoleList roles={experience} />
      </Section>

      <Section
        id="achievements"
        title="Achievements"
        label
        more={{ href: "/education#certifications", label: "Certifications" }}
      >
        <AchievementList items={achievements} />
      </Section>

      <Section
        id="education"
        title="Education"
        label
        more={{ href: "/education", label: "More on my education" }}
      >
        <EducationList items={education} />
      </Section>

      <Section
        id="stack"
        title="Stack"
        sub="What I reach for, day to day."
        more={{ href: "/stack", label: "How I use them" }}
      >
        <div className="cards">
          <div className="card">
            <div className="card__body">
              <StackGrid items={stack} />
            </div>
          </div>
          <div className="card">
            <div className="card__body">
              <span className="medium">GitHub activity</span>
              <div className="overflow-x-auto">
                <ContribGrid cal={cal} />
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section
        id="writing"
        title="Writing"
        sub="Notes from building things."
        more={{ href: "/blog", label: "All writing" }}
      >
        <PostRows posts={posts.slice(0, 3)} summaries={false} />
      </Section>
    </SiteShell>
  );
}
