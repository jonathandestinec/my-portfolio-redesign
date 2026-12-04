import { createElement } from 'react'
import { renderToBuffer, renderToString } from '@react-pdf/renderer'
import { education, experience } from '@/content/experience'
import { projects } from '@/content/projects'
import { site } from '@/content/site'
import { stack, stackCategories } from '@/content/stack'
import { siteUrl } from '@/lib/site-url'
import { ResumeDocument } from './ResumeDocument'

/**
 * `compress: false` is for tests only (readable text streams). The route never sets it.
 * react-pdf's renderToBuffer always compresses; renderToString is its only uncompressed path.
 */
/** The résumé is one page: the first projects by their Order; the footer links to /works for the rest. */
export const RESUME_PROJECTS = 3

/** Everything the résumé is rendered from. */
export function resumeData() {
  return { site, siteUrl: siteUrl(), experience, education, stack, stackCategories, projects: projects.slice(0, RESUME_PROJECTS) }
}

export async function buildResumePdf(opts: { compress?: boolean } = {}): Promise<Uint8Array> {
  const el = createElement(ResumeDocument, { data: resumeData() })
  if (opts.compress === false) {
    return new Uint8Array(Buffer.from(await renderToString(el as never), 'latin1'))
  }
  return new Uint8Array(await renderToBuffer(el as never))
}
