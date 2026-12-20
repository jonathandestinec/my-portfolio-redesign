import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { AchievementList, EducationList } from "@/components/blocks/Entries";
import { Section } from "@/components/blocks/Section";
import { Intro, Lead } from "@/components/hero/Lead";
import { SiteShell } from "@/components/layout/SiteShell";
import { certificates, education } from "@/content/experience";

export const metadata: Metadata = pageMeta({
  title: "Education",
  description: "The courses and certifications behind Destine Jonathan's work as a full stack developer, including GIZ Tech4Youth AI training.",
  path: "/education",
});

export default function EducationPage() {
  return (
    <SiteShell current="/education">
      <Intro narrow>
        <Lead
          title="Education."
          statements={[
            ["A frontend course that turned tinkering into shipping, a four-month AI programme, and now software development training at Welup Digital."],
            ["Most of what I know now, I learned by building."],
          ]}
        />
      </Intro>

      <Section
        id="studies"
        title="Studies"
        label
        more={{ href: "/experience", label: "Experience" }}
      >
        <EducationList items={education} full />
      </Section>

      {certificates.length > 0 ? (
        <Section id="certifications" title="Certifications" label>
          <AchievementList items={certificates} full />
        </Section>
      ) : null}
    </SiteShell>
  );
}
