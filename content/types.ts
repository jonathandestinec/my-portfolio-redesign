export type Img = { src: string; alt: string; width?: number; height?: number }

/**
 * A link inside display text; `note` hangs a handwritten note (e.g. "my favourite bits :)") under it,
 * `tone` gives it its own colour and `preview` pops up a picture when hovered.
 */
export type RichLink = { text: string; href: string; note?: string; tone?: LinkTone; preview?: Img }

export type LinkTone = 'violet' | 'green' | 'blue' | 'teal' | 'pink'

export type RichText = Array<string | RichLink>

export type Site = {
  firstName: string
  lastName: string
  role: string
  email: string
  calendarUrl: string
  githubUsername: string
  socials: { github: string; linkedin: string; x: string }
  /** Hero statements are built from the projects list (lib/content heroStatements). */
  hero: {
    lead: string
    intro: string
    /** Status lines under the buttons (contact page). */
    status: string[]
    /** One line under the pixel scene on the home page: open to work, place, remote. */
    caption: string[]
  }
  /** The full-screen pixel scene: where I am now, and the Spotify show it plays. */
  saver: {
    place: string
    /** IANA time zone for my clock, e.g. Africa/Lagos. */
    timeZone: string
    /** Spotify show id, the part after open.spotify.com/show/. */
    spotifyShow: string
  }
}

export type Chapter = {
  id: string
  title: string
  text: string
  /** Screens shown under the chapter; 1 = full width, 2+ = side by side. */
  images: (Img & { phone?: boolean })[]
}

export type Project = {
  slug: string
  name: string
  /** Short clause for the home hero, after the name: "Huddle, {blurb}". */
  blurb: string
  /** Second half of the case-study title: "AgroHub: {tagline}". */
  tagline: string
  context: string
  summary: string
  /** Case-study paragraphs under the title. */
  story: string[]
  chapters: Chapter[]
  /** Carousel slide, Works card and case-study header image. */
  cover: Img
  role: string
  stack: string[]
  year: string
  status: 'in-progress' | 'shipped'
  links: { live?: string; repo?: string }
  /** Work tags (lib/proposals/tags.ts), used to suggest relevant work in client proposals. */
  tags: string[]
  /** A short looping film of the project (video/ renders it), with a still poster. */
  film?: { src: string; poster: string }
}

/** Square logo in /public/logos, or initials shown on a plain tile when there is none yet. */
export type Logo = { src: string } | { initials: string }

export type Role = {
  slug: string
  start: string
  end: string
  title: string
  company: string
  companyUrl?: string
  logo: Logo
  /** e.g. "Internship", "Contract", "Programme" */
  type?: string
  location?: string
  summary: string
  /** Longer write-up shown when the entry is opened. */
  details: string
  highlights: string[]
  stack: string[]
}

export type Education = {
  slug: string
  date: string
  course: string
  institution: string
  institutionUrl?: string
  logo: Logo
  location: string
  summary: string
  details: string
  highlights: string[]
}

/** An award, or a certificate with its credential ID. */
export type Achievement = {
  slug: string
  kind: 'award' | 'certificate'
  title: string
  issuer: string
  issuerUrl?: string
  logo: Logo
  /** e.g. Dec 2026 */
  date: string
  summary: string
  details: string
  highlights: string[]
  credentialId?: string
  /** A page on this site it relates to, e.g. /work/royal-beads-edo. */
  related?: string
}

export type StackCategory = 'frontend' | 'backend' | 'tools' | 'design'

/** icon = simple-icons slug, or a built-in: 'terminal' | 'key' | 'card' | 'check' */
export type StackItem = { name: string; category: StackCategory; icon: string }

export type PlaygroundItem = {
  name: string
  group: 'client' | 'experiment'
  role: string
  summary: string
  stack?: string[]
  url?: string
  repo?: string
  /** Work tags, used to suggest relevant work in client proposals. */
  tags: string[]
}
