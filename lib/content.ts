import { projects } from '@/content/projects'
import { site } from '@/content/site'
import type {
  Img,
  LinkTone,
  PlaygroundItem,
  Project,
  RichText,
} from '@/content/types'

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug)
}

export function getNextProject(slug: string): Project | null {
  if (projects.length < 2) return null
  const i = projects.findIndex((p) => p.slug === slug)
  if (i === -1) return null
  return projects[(i + 1) % projects.length]
}

export type CarouselSlide = { image: Img; tag: string; href: string; phone?: boolean }

/** One slide per featured project (its cover), in project order. */
export function homeSlides(): CarouselSlide[] {
  return projects.map((p) => ({
    image: p.cover,
    tag: p.name,
    href: `/work/${p.slug}`,
  }))
}

/**
 * Home hero statements, built from the projects list so a new project slots in
 * without rewriting copy: the two newest are named and linked, and the last
 * line (with the hand note) points at everything else.
 */
const PROJECT_TONES: LinkTone[] = ['violet', 'green', 'teal', 'pink']

export function heroStatements(): RichText[] {
  const named = projects.slice(0, 2)
  const lately: RichText = ['Lately: ']
  named.forEach((p, i) => {
    if (i > 0) lately.push(', and ')
    lately.push(
      { text: p.name, href: `/work/${p.slug}`, tone: PROJECT_TONES[i % PROJECT_TONES.length], preview: p.cover },
      `, ${p.blurb}`,
    )
  })
  lately.push('.')
  return [
    [site.hero.intro],
    lately,
    ['More on the way. ', { text: 'See all my work', href: '/works', note: 'my favourite bits :)', tone: 'blue' }],
  ]
}

/** Works page intro: the same two products as the home page, in the same colours, with their peeks. */
export function worksStatements(): RichText[] {
  const [a, b] = projects.slice(0, 2)
  const link = (p: (typeof projects)[number], i: number): RichText[number] => ({
    text: p.name,
    href: `/work/${p.slug}`,
    tone: PROJECT_TONES[i],
    preview: p.cover,
  })
  return [
    ['Two products I built end to end, ', link(a, 0), ' and ', link(b, 1), ', and the smaller things around them.'],
    ['Drag through the screens, or open the case study.'],
  ]
}

export { filterStack } from '@/content/stack'

export function rangeLabel(start: string, end: string): string {
  return start === end ? start : `${start} – ${end}`
}


/** True when the project lives on its own domain rather than a *.vercel.app preview URL. */
export function hasCustomDomain(item: PlaygroundItem): boolean {
  if (!item.url) return false
  return !new URL(item.url).hostname.endsWith('.vercel.app')
}

export function groupPlayground(items: PlaygroundItem[]): {
  client: PlaygroundItem[]
  experiment: PlaygroundItem[]
} {
  const clients = items.filter((i) => i.group === 'client')
  return {
    // Client work on a custom domain first; Array.prototype.sort is stable, so
    // each half keeps the order it has in content/playground.ts.
    client: clients.sort((a, b) => Number(hasCustomDomain(b)) - Number(hasCustomDomain(a))),
    experiment: items.filter((i) => i.group === 'experiment'),
  }
}
