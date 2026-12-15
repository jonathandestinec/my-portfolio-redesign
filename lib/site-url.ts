/** Public origin of the site: the address destine.dev settles on. Set NEXT_PUBLIC_SITE_URL to override. */
export const DEFAULT_SITE_URL = 'https://www.destine.dev'

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '')
}

/**
 * The address search engines and sharing cards should use: always the live
 * domain, whatever NEXT_PUBLIC_SITE_URL says, so previews and an old value in
 * the environment can't point Google at another host.
 */
export const CANONICAL_URL = 'https://www.destine.dev'
