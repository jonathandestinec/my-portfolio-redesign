import "server-only";
import sharp from "sharp";

/** The shape link previews show large without cropping. WhatsApp wants it under 600 KB; these come out around 100. */
export const SHARE_SIZE = { width: 1200, height: 630 } as const;
const PAPER = "#f2efe8";

/**
 * A photo card as a link's preview picture: the whole card, full height in the middle, with its own
 * background colour (taken from its top-left corner) carried on to both sides. An app that shows a
 * small square instead cuts the middle out, which is the card again.
 */
export async function shareCard(card: Buffer): Promise<Buffer> {
  const { data, info } = await sharp(card)
    .autoOrient()
    .resize({ ...SHARE_SIZE, fit: "inside" })
    .flatten({ background: PAPER })
    .toColourspace("srgb")
    .raw()
    .toBuffer({ resolveWithObject: true });
  const [r, g, b] = data;
  return sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels } })
    .resize({ ...SHARE_SIZE, fit: "contain", background: { r, g, b } })
    .jpeg({ quality: 88, chromaSubsampling: "4:4:4", mozjpeg: true })
    .toBuffer();
}
