import achievementsData from './achievements.json'
import educationData from './education.json'
import experienceData from './experience.json'
import type { Achievement, Education, Logo, Role } from './types'

/**
 * Logo as stored by the admin panel: an uploaded image, or initials when there is none.
 * The admin panel leaves out empty fields when it saves, so either may be missing.
 */
type StoredLogo = { image?: string | null; initials?: string | null }

const toLogo = (l: StoredLogo): Logo =>
  l.image ? { src: l.image } : { initials: l.initials?.trim() || '?' }

/** Empty strings from the admin panel mean "not set". */
const opt = (s: string | null | undefined) => (s ? s : undefined)

/** Roles, in display order. Edited in the admin panel ("Experience"), stored in content/experience.json. */
export const experience: Role[] = experienceData.roles.map((r) => ({
  slug: r.slug,
  start: r.start,
  end: r.end,
  title: r.title,
  company: r.company,
  companyUrl: opt(r.companyUrl),
  logo: toLogo(r.logo),
  type: opt(r.type),
  location: opt(r.location),
  summary: r.summary,
  details: r.details,
  highlights: r.highlights,
  stack: r.stack,
}))

/** Courses and studies, in display order. Edited in the admin panel ("Education"), stored in content/education.json. */
export const education: Education[] = educationData.items.map((e) => ({
  slug: e.slug,
  date: e.date,
  course: e.course,
  institution: e.institution,
  institutionUrl: opt(e.institutionUrl),
  logo: toLogo(e.logo),
  location: e.location,
  summary: e.summary,
  details: e.details,
  highlights: e.highlights,
}))

/** Awards and certificates, in display order. Edited in the admin panel ("Achievements"), stored in content/achievements.json. */
export const achievements: Achievement[] = achievementsData.items.map((a) => ({
  slug: a.slug,
  kind: a.kind === 'certificate' ? 'certificate' : 'award',
  title: a.title,
  issuer: a.issuer,
  issuerUrl: opt(a.issuerUrl),
  logo: toLogo(a.logo),
  date: a.date,
  summary: a.summary,
  details: a.details,
  highlights: a.highlights,
  credentialId: opt(a.credentialId),
  related: opt(a.related),
}))

export const certificates: Achievement[] = achievements.filter((a) => a.kind === 'certificate')
