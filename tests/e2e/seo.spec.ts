import { expect, test } from '@playwright/test'

test('sitemap lists routes', async ({ request }) => {
  const t = await (await request.get('/sitemap.xml')).text()
  for (const p of ['/works', '/experience', '/education', '/stack', '/contact', '/blog', '/work/agrohub', '/blog/agrohub-payment-held-until-delivery']) expect(t).toContain(p)
})
test('robots links sitemap', async ({ request }) => {
  expect(await (await request.get('/robots.txt')).text()).toContain('sitemap.xml')
})
test('rss valid-ish', async ({ request }) => {
  const r = await request.get('/blog/rss.xml')
  expect(r.headers()['content-type']).toContain('application/rss+xml')
  expect(await r.text()).toContain('<item>')
})
test('og images', async ({ request }) => {
  for (const u of ['/opengraph-image', '/work/agrohub/opengraph-image', '/blog/agrohub-payment-held-until-delivery/opengraph-image']) {
    const r = await request.get(u)
    expect(r.status()).toBe(200)
    expect(r.headers()['content-type']).toBe('image/png')
  }
})
test('every page has one link preview picture', async ({ page }) => {
  for (const p of ['/', '/works', '/experience', '/education', '/stack', '/contact', '/blog']) {
    await page.goto(p)
    for (const tag of ['meta[property="og:image"]', 'meta[name="twitter:image"]']) {
      await expect(page.locator(tag)).toHaveCount(1)
      expect(new URL((await page.locator(tag).getAttribute('content'))!).pathname).toBe('/opengraph-image')
    }
  }
})
test('og images 404 for unknown slugs', async ({ request }) => {
  for (const u of ['/work/nope/opengraph-image', '/blog/nope/opengraph-image']) {
    expect((await request.get(u)).status()).toBe(404)
  }
})
test('titles', async ({ page }) => {
  await page.goto('/work/agrohub')
  await expect(page).toHaveTitle('AgroHub — Destine Jonathan')
  await page.goto('/blog')
  await expect(page).toHaveTitle('Writing — Destine Jonathan')
  await page.goto('/works')
  await expect(page).toHaveTitle('Works — Destine Jonathan')
  await page.goto('/experience')
  await expect(page).toHaveTitle('Experience — Destine Jonathan')
  await page.goto('/')
  await expect(page).toHaveTitle('Destine Jonathan — Full Stack Developer in Nigeria')
})
test('og + rss link tags in head', async ({ page }) => {
  await page.goto('/work/agrohub')
  await expect(page.locator('meta[property="og:image"]')).toHaveCount(1)
  await expect(page.locator('link[type="application/rss+xml"]')).toHaveCount(1)
})
test('each page names its own canonical address', async ({ page }) => {
  for (const p of ['/', '/works', '/work/agrohub', '/blog']) {
    await page.goto(p)
    const href = await page.locator('link[rel="canonical"]').getAttribute('href')
    expect(new URL(href!).pathname).toBe(p)
  }
})
test('home page describes the person for search engines', async ({ page }) => {
  await page.goto('/')
  const raw = await page.locator('script[type="application/ld+json"]').first().textContent()
  const data = JSON.parse(raw!)
  const person = data['@graph'].find((n: { '@type': string }) => n['@type'] === 'Person')
  expect(person.name).toBe('Destine Jonathan')
  expect(person.sameAs).toContain('https://github.com/jonathandestinec')
})
