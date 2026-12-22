// @vitest-environment node
import { expect, test } from 'vitest'
import { decide, deviceMark, gateEnabled, isAdminPath, isOwnBrowser, isOwnDevice, isProposalPath, openTicket, ticketValid } from '@/lib/admin-gate'

const env = { entryPath: '/studio-abc12345', token: 'x'.repeat(48) }

test('admin paths are Studio (/keystatic) and the proposals admin (/desk) only', () => {
  for (const p of ['/keystatic', '/keystatic/branch/master', '/api/keystatic', '/api/keystatic/github/login', '/desk', '/desk/abc/preview', '/api/desk/abc/pdf'])
    expect(isAdminPath(p)).toBe(true)
  for (const p of ['/', '/keystatics', '/api/keystaticx', '/works', '/studio-abc12345', '/desks', '/p/acme-x', '/api/p/acme-x/pdf'])
    expect(isAdminPath(p)).toBe(false)
})

test('client proposal pages are recognised for noindex headers', () => {
  expect(isProposalPath('/p/acme-abc')).toBe(true)
  expect(isProposalPath('/api/p/acme-abc/sign')).toBe(true)
  expect(isProposalPath('/for/acme-abc')).toBe(true)
  expect(isProposalPath('/api/for/acme-abc/logo')).toBe(true)
  expect(isProposalPath('/projects')).toBe(false)
  expect(isProposalPath('/p')).toBe(false)
})

test('visitors get a 404 on admin paths; other pages pass through', () => {
  expect(decide('/keystatic', undefined, env)).toEqual({ kind: 'not-found' })
  expect(decide('/api/keystatic/github/login', 'wrong', env)).toEqual({ kind: 'not-found' })
  expect(decide('/works', undefined, env)).toEqual({ kind: 'pass' })
  expect(decide('/studio-wrong999', undefined, env)).toEqual({ kind: 'pass' })
})

test('the entry address hands out the token; the token opens the panel', () => {
  expect(decide('/studio-abc12345', undefined, env)).toEqual({ kind: 'enter', token: env.token })
  expect(decide('/keystatic', env.token, env)).toEqual({ kind: 'admin' })
  expect(decide('/api/keystatic/github/oauth/callback', env.token, env)).toEqual({ kind: 'admin' })
})

test('without a valid gate config the panel is closed in production and open only in dev', () => {
  for (const bad of [{}, { entryPath: '/short', token: 'x'.repeat(48) }, { entryPath: '/studio-abc12345', token: 'short' }]) {
    expect(gateEnabled(bad)).toBe(false)
    expect(decide('/keystatic', undefined, bad)).toEqual({ kind: 'not-found' })
    expect(decide('/keystatic', undefined, { ...bad, dev: true })).toEqual({ kind: 'admin' })
  }
  // An unset gate never turns some other page into an entry address.
  expect(decide('/studio-abc12345', undefined, {})).toEqual({ kind: 'pass' })
})

test('my own browser is the one holding the gate token', () => {
  expect(isOwnBrowser(env.token, env)).toBe(true)
  expect(isOwnBrowser('wrong', env)).toBe(false)
  expect(isOwnBrowser(undefined, env)).toBe(false)
  expect(isOwnBrowser('short', { ...env, token: 'short' })).toBe(false)
})

test('a device mark says it’s my device and never opens the desk', () => {
  const mark = deviceMark(env)!
  expect(isOwnDevice(mark, env)).toBe(true)
  expect(mark).not.toContain(env.token)
  expect(decide('/desk', mark, env)).toEqual({ kind: 'not-found' })
  for (const bad of [undefined, '', 'wrong', env.token]) expect(isOwnDevice(bad, env)).toBe(false)
  // Nothing counts as mine while the gate is off.
  expect(deviceMark({})).toBeNull()
  expect(isOwnDevice(mark, {})).toBe(false)
})

test('the desk’s ticket marks a device for one page, for a day', () => {
  const now = Date.UTC(2026, 0, 1)
  const ticket = openTicket('acme-abc', env, now)!
  expect(ticketValid(ticket, 'acme-abc', env, now + 60_000)).toBe(true)
  expect(ticketValid(ticket, 'other-abc', env, now)).toBe(false)
  expect(ticketValid(ticket, 'acme-abc', env, now + 25 * 60 * 60 * 1000)).toBe(false)
  expect(ticketValid(ticket.replace(/^\d+/, (n) => String(Number(n) + 1e9)), 'acme-abc', env, now)).toBe(false)
  for (const bad of [null, '', 'x', '9999999999999.', deviceMark(env)]) expect(ticketValid(bad, 'acme-abc', env, now)).toBe(false)
  expect(openTicket('acme-abc', {}, now)).toBeNull()
})
