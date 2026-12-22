/** The live address, and the only one search engines, sharing cards and clients are given. */
export const CANONICAL_URL = 'https://www.destine.dev'

/**
 * Origin for links that leave the site: client pages, invoices, payment returns, emails.
 * Always the live domain, so an old address in the environment can't reach a client.
 * NEXT_PUBLIC_SITE_URL only counts when it points at this computer.
 */
export function siteUrl(): string {
  const local = process.env.NEXT_PUBLIC_SITE_URL
  return local && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/?$/.test(local) ? local.replace(/\/$/, '') : CANONICAL_URL
}
