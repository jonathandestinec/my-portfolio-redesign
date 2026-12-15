import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { RoleList } from "@/components/blocks/Entries";
import { Section } from "@/components/blocks/Section";
import { Intro, Lead } from "@/components/hero/Lead";
import { SiteShell } from "@/components/layout/SiteShell";
import { experience } from "@/content/experience";

export const metadata: Metadata = pageMeta({
  title: "Experience",
  description: "Destine Jonathan's work as a frontend and full stack developer: the teams, the roles and what was built.",
  path: "/experience",
});

const stackCount = new Set(experience.flatMap((r) => r.stack)).size;

export default function ExperiencePage() {
  return (
    <SiteShell current="/experience">
      <Intro narrow>
        <Lead
          title="Experience."
          statements={[
            ["Agency client work, product teams and programmes, mostly remote, since 2024."],
            ["Open any role to see what I did there and what I used."],
          ]}
        />
      </Intro>

      <Section
        id="roles"
        title="Roles"
        label
        sub={`${experience.length} roles · ${stackCount} tools across them`}
        more={{ href: "/education", label: "Education" }}
      >
        <RoleList roles={experience} full />
      </Section>
    </SiteShell>
  );
}
