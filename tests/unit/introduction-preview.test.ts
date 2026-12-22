// @vitest-environment node
import { describe, expect, test } from 'vitest'
import { introductionPreview } from '@/lib/proposals/introduction-preview'
import { emptyIntroduction } from '@/lib/proposals/introduction-types'

const path = '/for/acme-AAAAAAAAAAAAAAAAAAAAAA'
const card = (name: string) => `introductions/00000000-0000-0000-0000-000000000000/${name}`
const intro = (over = {}) => ({ business: 'Acme Foods by Ada', content: { ...emptyIntroduction(), shortName: 'Acme', cardKey: card('card-a1b2c3.png'), ...over } })

describe('what a shared introduction link shows', () => {
  test('the business’s own card, at the address of its own page', () => {
    const p = introductionPreview(intro(), path)
    expect(p.image).toBe(`/api${path}/card?v=a1b2c3`)
    expect(p.url).toBe(path)
  })
  test('a new card gets a new address, so apps don’t keep the old picture', () => {
    expect(introductionPreview(intro({ cardKey: card('card-d4e5f6.png') }), path).image).toBe(`/api${path}/card?v=d4e5f6`)
  })
  test('with no card yet, the site’s own picture', () => {
    expect(introductionPreview(intro({ cardKey: null }), path).image).toBe('/opengraph-image')
  })
  test('words for the business by the name they use, and nothing from the research', () => {
    const p = introductionPreview(intro({ idea: 'secret idea', noticed: [{ title: 'secret problem', text: '', seenIn: '', answer: '' }] }), path)
    expect(p.title).toBe('An idea for Acme, from Destine Jonathan')
    expect(p.description).toBe('Made for Acme. Have a look when it suits you.')
    expect(introductionPreview(intro({ shortName: ' ' }), path).title).toBe('An idea for Acme Foods by Ada, from Destine Jonathan')
    expect(JSON.stringify(p)).not.toContain('secret')
  })
  test('an unnamed one, or a link that opens nothing, names nobody', () => {
    const unnamed = introductionPreview({ business: '', content: emptyIntroduction() }, path)
    expect(unnamed.title).toBe('An idea for you, from Destine Jonathan')
    expect(introductionPreview(null, null)).toEqual({ ...unnamed, url: undefined })
  })
})
