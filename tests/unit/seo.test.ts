import { describe, expect, test } from 'vitest'
import { pageMeta, SHARE_IMAGE } from '@/lib/seo'

describe('link preview pictures', () => {
  test('a page without its own picture gets the site one', () => {
    expect(pageMeta({ title: 'Works', description: 'd', path: '/works' }).openGraph?.images).toEqual([SHARE_IMAGE])
  })

  test('a page with its own picture leaves it to the file beside it', () => {
    // Next.js only uses the file when no images are named, so the key itself has to be missing.
    expect(pageMeta({ title: 'AgroHub', description: 'd', path: '/work/agrohub', ownImage: true }).openGraph).not.toHaveProperty('images')
  })

  test('the personal line is never reworded', () => {
    expect(SHARE_IMAGE.alt).toContain('I build full stack applications and the automations behind them')
  })
})
