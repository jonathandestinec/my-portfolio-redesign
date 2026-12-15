import path from 'node:path'
import { Document, Font, Page, StyleSheet, Text, View } from '@react-pdf/renderer'
import type { Achievement, Education, Project, Role, Site, StackItem } from '@/content/types'
import { rangeLabel } from '@/lib/content'

export type ResumeData = {
  site: Site
  siteUrl: string
  experience: Role[]
  education: Education[]
  achievements: Achievement[]
  /** Already picked and ordered: one line of the main tools. */
  skills: StackItem[]
  projects: Project[]
}

// The site's own type (Funnel Display and Funnel Sans, SIL Open Font License).
const FONTS = path.join(process.cwd(), 'lib', 'resume', 'fonts')
Font.register({
  family: 'Funnel Display',
  fonts: [
    { src: path.join(FONTS, 'FunnelDisplay-Regular.ttf'), fontWeight: 400 },
    { src: path.join(FONTS, 'FunnelDisplay-Medium.ttf'), fontWeight: 500 },
  ],
})
Font.register({
  family: 'Funnel Sans',
  fonts: [
    { src: path.join(FONTS, 'FunnelSans-Regular.ttf'), fontWeight: 400 },
    { src: path.join(FONTS, 'FunnelSans-Medium.ttf'), fontWeight: 500 },
  ],
})
Font.registerHyphenationCallback((word) => [word])

// The site's colours and spacing guide (4, 8, 12, 16, 24, 32, 48), in points.
const INK = '#21201d'
const MUTED = '#5d5b55'
const FAINT = '#6e6c65'
const ACCENT = '#2563eb'

const s = StyleSheet.create({
  page: {
    paddingVertical: 48,
    paddingHorizontal: 48,
    backgroundColor: '#fbfaf6',
    fontFamily: 'Funnel Sans',
    fontSize: 9,
    lineHeight: 1.5,
    color: INK,
  },
  nameRow: { flexDirection: 'row', alignItems: 'flex-end' },
  name: { fontFamily: 'Funnel Display', fontWeight: 500, fontSize: 22, lineHeight: 1, letterSpacing: -0.6 },
  dot: { width: 5, height: 5, marginLeft: 3, marginBottom: 3, borderRadius: 3, backgroundColor: ACCENT },
  role: { marginTop: 8, color: MUTED },
  contact: { marginTop: 4, color: FAINT },
  intro: { marginTop: 24, maxWidth: 380, fontFamily: 'Funnel Display', fontSize: 12, lineHeight: 1.35, letterSpacing: -0.15 },
  section: { marginTop: 24 },
  heading: { marginBottom: 12, fontFamily: 'Funnel Display', fontWeight: 500, fontSize: 9, color: FAINT },
  item: { marginBottom: 12 },
  itemTop: { flexDirection: 'row', justifyContent: 'space-between' },
  strong: { fontWeight: 500 },
  muted: { color: MUTED },
  faint: { color: FAINT },
  // Pinned to the bottom edge so it never pushes the page onto a second sheet.
  foot: { position: 'absolute', bottom: 32, left: 48, fontSize: 8, color: FAINT },
})

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={s.section}>
      <Text style={s.heading}>{title}</Text>
      {children}
    </View>
  )
}

/** How many roles keep their one-line summary; the rest are title and dates only. */
const ROLE_SUMMARIES = 3

/**
 * One calm page in the site's look: lots of space, only what a reader needs,
 * and the rest left to the website.
 */
export function ResumeDocument({ data }: { data: ResumeData }) {
  const { site, siteUrl, projects } = data
  const name = `${site.firstName} ${site.lastName}`.replace(/\b\w/g, (c) => c.toUpperCase())
  const host = (u: string) => u.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '')
  return (
    <Document title={`${name} - Resume`} author={name}>
      <Page size="A4" style={s.page}>
        {/* First in the markup, absolutely placed at the bottom: it can't push content onto a second page. */}
        <Text style={s.foot} fixed>
          More work at {host(siteUrl)}/works
        </Text>

        <View style={s.nameRow}>
          <Text style={s.name}>
            {site.firstName} {site.lastName}
          </Text>
          <View style={s.dot} />
        </View>
        <Text style={s.role}>{site.role}</Text>
        <Text style={s.contact}>
          {[site.email, host(siteUrl), host(site.socials.github), host(site.socials.linkedin)].join('   ·   ')}
        </Text>

        <Text style={s.intro}>{site.hero.intro}</Text>

        <Section title="Experience">
          {data.experience.map((r, i) => (
            <View key={`${r.company}-${r.title}`} style={s.item} wrap={false}>
              <View style={s.itemTop}>
                <Text>
                  <Text style={s.strong}>{r.title}</Text>
                  <Text style={s.muted}>, {r.company}</Text>
                </Text>
                <Text style={s.faint}>{rangeLabel(r.start, r.end)}</Text>
              </View>
              {i < ROLE_SUMMARIES ? <Text style={s.muted}>{r.summary}</Text> : null}
            </View>
          ))}
        </Section>

        <Section title={projects.length > 1 ? 'Projects' : 'Project'}>
          {projects.map((p) => (
            <View key={p.slug} style={s.item} wrap={false}>
              <Text>
                <Text style={s.strong}>{p.name}</Text>
                <Text style={s.muted}>, {p.summary}</Text>
              </Text>
            </View>
          ))}
        </Section>

        {data.achievements.length ? (
          <Section title="Recognition">
            {data.achievements.map((a) => (
              <View key={a.slug} style={s.itemTop} wrap={false}>
                <Text>
                  <Text style={s.strong}>{a.title}</Text>
                  <Text style={s.muted}>, {a.issuer}</Text>
                </Text>
                <Text style={s.faint}>{a.date}</Text>
              </View>
            ))}
          </Section>
        ) : null}

        <Section title="Skills">
          <Text style={s.muted}>{data.skills.map((i) => i.name).join(', ')}</Text>
        </Section>

        <Section title="Education">
          {data.education.map((e) => (
            <View key={e.course} style={[s.itemTop, { marginBottom: 4 }]} wrap={false}>
              <Text>
                <Text style={s.strong}>{e.course}</Text>
                <Text style={s.muted}>, {e.institution}</Text>
              </Text>
              <Text style={s.faint}>{e.date}</Text>
            </View>
          ))}
        </Section>
      </Page>
    </Document>
  )
}
