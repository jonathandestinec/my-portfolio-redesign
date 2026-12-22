// @vitest-environment node
import sharp from 'sharp'
import { expect, test } from 'vitest'
import { SHARE_SIZE, shareCard } from '@/lib/proposals/share-card'

const PAPER = { r: 242, g: 239, b: 232 }
const INK = { r: 20, g: 40, b: 200 }

/** A paper card with a solid ink block along its bottom half, like the real ones. */
const card = (width: number, height: number) =>
  sharp({ create: { width, height, channels: 3, background: PAPER } })
    .composite([{ input: { create: { width, height: height / 2, channels: 3, background: INK } }, gravity: 'south' }])
    .png()
    .toBuffer()

async function pixels(jpeg: Buffer) {
  const { data, info } = await sharp(jpeg).raw().toBuffer({ resolveWithObject: true })
  return (x: number, y: number) => [...data.subarray((y * info.width + x) * info.channels, (y * info.width + x) * info.channels + 3)]
}
const near = (got: number[], want: { r: number; g: number; b: number }) =>
  [want.r, want.g, want.b].forEach((v, i) => expect(Math.abs(got[i] - v)).toBeLessThan(8))

test('a square card sits whole in the middle, on its own background', async () => {
  const out = await shareCard(await card(2160, 2160))
  const meta = await sharp(out).metadata()
  expect([meta.format, meta.width, meta.height]).toEqual(['jpeg', SHARE_SIZE.width, SHARE_SIZE.height])
  expect(out.length).toBeLessThan(300_000)
  const at = await pixels(out)
  near(at(10, 620), PAPER) // left of the card
  near(at(1190, 620), PAPER) // right of it
  near(at(295, 620), INK) // the card's own left edge
  near(at(905, 620), INK) // and its right edge
  near(at(600, 5), PAPER) // its top is there
})

test('a tall card isn’t cropped either', async () => {
  const at = await pixels(await shareCard(await card(2160, 2700)))
  near(at(600, 5), PAPER)
  near(at(600, 625), INK)
  near(at(340, 625), PAPER)
  near(at(355, 625), INK)
})

test('see-through and grey pictures come out in full colour, not black', async () => {
  const clear = await sharp({ create: { width: 400, height: 400, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).webp().toBuffer()
  near((await pixels(await shareCard(clear)))(600, 300), PAPER)
  const grey = await sharp({ create: { width: 400, height: 400, channels: 3, background: { r: 128, g: 128, b: 128 } } }).toColourspace('b-w').png().toBuffer()
  near((await pixels(await shareCard(grey)))(10, 300), { r: 128, g: 128, b: 128 })
})

test('a file that isn’t a picture is refused', async () => {
  await expect(shareCard(Buffer.from('nope'))).rejects.toThrow()
})
