import { createElement } from 'react'
import { renderToBuffer, renderToString } from '@react-pdf/renderer'
import { achievements, education, experience } from '@/content/experience'
import { projects } from '@/content/projects'
import { site } from '@/content/site'
import { stack } from '@/content/stack'
import { CANONICAL_URL } from '@/lib/site-url'
import { ResumeDocument } from './ResumeDocument'

/**
 * `compress: false` is for tests only (readable text streams). The route never sets it.
 * react-pdf's renderToBuffer always compresses; renderToString is its only uncompressed path.
 */
/** The résumé is one calm page: the first projects by their Order; the footer links to /works for the rest. */
export const RESUME_PROJECTS = 2

/** The tools named on the résumé, in this order. Anything not in the stack is skipped. */
export const RESUME_SKILLS = [
  'Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Bun', 'PostgreSQL', 'Prisma', 'Drizzle', 'Paystack', 'n8n',
]

/** Everything the résumé is rendered from. */
export function resumeData() {
  const skills = RESUME_SKILLS.flatMap((name) => stack.filter((i) => i.name === name))
  return {
    site,
    siteUrl: CANONICAL_URL,
    experience,
    education: education.slice(0, 2),
    achievements: achievements.filter((a) => a.kind === 'award').slice(0, 2),
    skills,
    projects: projects.slice(0, RESUME_PROJECTS),
  }
}

export async function buildResumePdf(opts: { compress?: boolean } = {}): Promise<Uint8Array> {
  const el = createElement(ResumeDocument, { data: resumeData() })
  if (opts.compress === false) {
    return new Uint8Array(Buffer.from(await renderToString(el as never), 'latin1'))
  }
  return new Uint8Array(await renderToBuffer(el as never))
}
