import { render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { IntroductionView } from '@/components/proposals/IntroductionView'
import { STILL_H, STILL_W } from '@/lib/pixel/still'
import { STILLS } from '@/lib/pixel/stills'
import {
  emptyIntroduction,
  fillCity,
  foundLabel,
  foundPage,
  introductionGaps,
  introStatus,
  isAheadOfTime,
  isPreviewBot,
  MY_CITY,
  PAGE_LINK,
  replyLink,
  waNumber,
  webUrl,
  type IntroductionContent,
} from '@/lib/proposals/introduction-types'

vi.mock('next/image', () => ({ default: ({ src, alt }: { src: string; alt: string }) => <span role="img" aria-label={alt} data-src={src} /> }))

const full: IntroductionContent = {
  ...emptyIntroduction(),
  shortName: 'Acme',
  contactName: 'Ada',
  foundUrl: 'https://www.instagram.com/acmebakes/',
  logoKey: 'introductions/00000000-0000-0000-0000-000000000000/logo-1.png',
  cardKey: 'introductions/00000000-0000-0000-0000-000000000000/card-1.png',
  scene: 'cake',
  idea: 'I have an idea for Acme.',
  opening: 'Hello there.\n\nSecond paragraph.',
  noticed: [{ title: 'Prices are spread out', text: 'One post at a time.', seenIn: 'Seen in captions', answer: 'one page' }],
  proposal: 'One order page.',
  steps: [{ title: 'They choose', text: 'From one menu.' }],
  gains: ['One list of orders'],
  replyTo: '+234 800 000 0000',
}

describe('phone numbers for wa.me', () => {
  test('local, international and spaced numbers come out the same', () => {
    for (const n of ['0800 000 0000', '+234 800 000 0000', '00234 800 000 0000', '234-800-000-0000']) expect(waNumber(n)).toBe('2348000000000')
    expect(waNumber('+1 (404) 555-0100')).toBe('14045550100')
  })
  test('anything that can’t be a number gives no link', () => {
    for (const n of ['', 'call me', '0800', '+1']) expect(waNumber(n)).toBeNull()
    expect(replyLink({ replyTo: '', shortName: 'Acme' })).toBeNull()
  })
  test('the reply names the business', () => {
    expect(decodeURIComponent(replyLink(full)!)).toBe('https://wa.me/2348000000000?text=Hi Destine, I read your idea for Acme.')
  })
})

test('only web addresses become links', () => {
  expect(webUrl('https://www.instagram.com/acme/')).toBe('https://www.instagram.com/acme/')
  expect(webUrl('javascript:alert(1)')).toBeNull()
  expect(webUrl('acme')).toBeNull()
  expect(foundLabel(full)).toBe('Instagram, acmebakes')
  expect(foundLabel({ foundOn: 'Instagram', foundUrl: '' })).toBe('Instagram')
})

test('their page names the place I looked, without saying “website page”', () => {
  expect(foundPage('Instagram')).toBe('Instagram page')
  expect(foundPage(' website ')).toBe('website')
  expect(foundPage('')).toBe('page')
})

test('the desk says what is missing, and nothing once it’s ready', () => {
  expect(introductionGaps('', emptyIntroduction()).length).toBeGreaterThan(5)
  expect(introductionGaps('Acme Foods', full)).toEqual([])
  expect(introductionGaps('Acme Foods', { ...full, message: 'Hello' }).join()).toContain(PAGE_LINK)
})

describe('the city I say I’m in', () => {
  const c = { ...full, opening: `I’m Destine, a developer in ${MY_CITY}.`, gains: [`Made in ${MY_CITY}`] }
  test('is Abuja unless I pick another, everywhere it’s mentioned', () => {
    expect(emptyIntroduction().basedIn).toBe('Abuja')
    expect(fillCity(c).opening).toBe('I’m Destine, a developer in Abuja.')
    expect(fillCity(c).message).toContain('a developer in Abuja.')
    const benin = fillCity({ ...c, basedIn: 'Benin City' })
    expect(benin.opening).toBe('I’m Destine, a developer in Benin City.')
    expect(benin.gains).toEqual(['Made in Benin City'])
    expect(JSON.stringify(benin)).not.toContain(MY_CITY)
    expect(benin.message).toContain(PAGE_LINK)
  })
  test('words typed with a city in them stay exactly as they were', () => {
    const typed = { ...full, opening: 'I’m Destine, a developer in Benin City.', message: 'I’m in Benin City. [page link]' }
    expect(fillCity(typed)).toEqual(typed)
  })
})

test('status follows what happened', () => {
  const sentAt = new Date()
  expect(introStatus({ sentAt: null, proposalId: null }, 0)).toBe('draft')
  expect(introStatus({ sentAt, proposalId: null }, 0)).toBe('sent')
  expect(introStatus({ sentAt, proposalId: null }, 2)).toBe('opened')
  expect(introStatus({ sentAt, proposalId: 'x' }, 2)).toBe('proposal')
})

test('link previews don’t count as the client opening it', () => {
  for (const ua of [null, 'WhatsApp/2.23.20.0 A', 'facebookexternalhit/1.1', 'TelegramBot (like TwitterBot)', 'Slackbot-LinkExpanding 1.0']) expect(isPreviewBot(ua)).toBe(true)
  expect(isPreviewBot('Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36')).toBe(false)
  expect(isPreviewBot('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1')).toBe(false)
})

test('automatic fetches don’t count as the client opening it', () => {
  for (const ua of [
    'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36 (compatible; Google-Read-Aloud; +https://support.google.com/webmasters/answer/1061943)',
    'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; SomeAssistant-User/1.0)',
    'meta-externalagent/1.1 (+https://developers.facebook.com/docs/sharing/webmasters/crawler)',
    'node',
    'python-requests/2.32.0',
  ])
    expect(isPreviewBot(ua)).toBe(true)
  // People reading inside an app are still people.
  for (const ua of [
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 350.0.0.0',
    'Mozilla/5.0 (Linux; Android 14; SM-A146B; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0 Mobile Safari/537.36',
    'Opera/9.80 (Android; Opera Mini/82.0/191.0; U; en) Presto/2.12.423 Version/12.16',
  ])
    expect(isPreviewBot(ua)).toBe(false)
})

test('a page a browser loads ahead of time isn’t an open', () => {
  expect(isAheadOfTime(new Headers({ 'sec-purpose': 'prefetch;prerender' }))).toBe(true)
  expect(isAheadOfTime(new Headers({ purpose: 'prefetch' }))).toBe(true)
  expect(isAheadOfTime(new Headers({ 'x-purpose': 'preview' }))).toBe(true)
  expect(isAheadOfTime(new Headers())).toBe(false)
})

describe('the page they see', () => {
  test('shows their side and keeps the desk notes private', () => {
    render(<IntroductionView business="Acme Foods" content={full} work={[]} logoUrl="/logo" />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Hi Ada.')
    expect(screen.getByText('I have an idea for Acme.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Prices are spread out' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Message me on WhatsApp' })).toHaveAttribute('href', replyLink(full))
    expect(screen.getByRole('img', { name: 'Acme Foods logo' })).toBeInTheDocument()
    expect(screen.queryByText(/Seen in captions/)).toBeNull()
    expect(screen.queryByText(/Our answer/)).toBeNull()
    expect(screen.getByText('I build full stack applications and the automations behind them.')).toBeInTheDocument()
  })
  test.each(Object.entries(STILLS))('the %s scene shows its own picture', (scene, still) => {
    render(<IntroductionView business="Acme Foods" content={{ ...full, scene: scene as keyof typeof STILLS }} work={[]} logoUrl={null} />)
    expect(screen.getByRole('img', { name: still.label })).toBeInTheDocument()
  })
  test('an empty one still opens, with no dead button', () => {
    render(<IntroductionView business="" content={emptyIntroduction()} work={[]} logoUrl={null} />)
    expect(screen.queryByRole('heading', { name: 'What I noticed' })).toBeNull()
    expect(screen.queryByRole('link', { name: 'Message me on WhatsApp' })).toBeNull()
  })
})

test.each(Object.values(STILLS))('$src: the moving cells stay inside the frame', (still) => {
  for (const [x, y, w] of still.layers.flatMap((l) => l.runs)) {
    expect(x).toBeGreaterThanOrEqual(0)
    expect(x + w).toBeLessThanOrEqual(STILL_W)
    expect(y).toBeLessThan(STILL_H)
  }
})
