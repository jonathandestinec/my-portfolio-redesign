import { afterEach, describe, expect, test, vi } from 'vitest'

vi.mock('server-only', () => ({}))

import { workCatalog } from '@/lib/proposals/content'
import { introductionUrl } from '@/lib/proposals/introductions'
import { invoiceUrl } from '@/lib/proposals/payments'
import { clientUrl } from '@/lib/proposals/service'
import { siteUrl } from '@/lib/site-url'

const LIVE = 'https://www.destine.dev'
const token = 'AAAAAAAAAAbbbbbbbbbb22'

afterEach(() => vi.unstubAllEnvs())

describe('the address clients are sent to', () => {
  test.each(['https://destinejc.vercel.app', 'https://destine.dev', 'not an address', ''])('is the live domain when NEXT_PUBLIC_SITE_URL is %j', (value) => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', value)
    expect(siteUrl()).toBe(LIVE)
  })

  test('is this computer when working locally', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'http://localhost:3100/')
    expect(siteUrl()).toBe('http://localhost:3100')
  })

  test('every link the desk hands out uses it, even with an old address in the environment', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://destinejc.vercel.app')
    expect(introductionUrl({ slug: 'acme', token })).toBe(`${LIVE}/for/acme-${token}`)
    expect(clientUrl({ slug: 'acme', token })).toBe(`${LIVE}/p/acme-${token}`)
    expect(invoiceUrl({ number: '2026-001', token }).startsWith(`${LIVE}/i/`)).toBe(true)
    const caseStudies = workCatalog().flatMap((w) => w.caseStudyUrl ?? [])
    expect(caseStudies.length).toBeGreaterThan(0)
    expect(caseStudies.filter((u) => !u.startsWith(`${LIVE}/work/`))).toEqual([])
  })
})
