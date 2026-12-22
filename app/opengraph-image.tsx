import { readFileSync } from 'node:fs'
import path from 'node:path'
import { ImageResponse } from 'next/og'
import { site } from '@/content/site'
import { ogContentType, ogSize } from '@/lib/og'
import { PERSONAL_LINE, SHARE_IMAGE } from '@/lib/seo'

export const alt = SHARE_IMAGE.alt
export const size = ogSize
export const contentType = ogContentType

const file = (...parts: string[]) => readFileSync(/*turbopackIgnore: true*/ path.join(process.cwd(), 'lib', ...parts))

/**
 * The picture for destine.dev in WhatsApp, X and the rest: my name, big, with Spark beside it.
 * Everything stays above y 512, because X writes the page title over the bottom-left corner.
 */
export default function Image() {
  const regular = file('resume', 'fonts', 'FunnelDisplay-Regular.ttf')
  const medium = file('resume', 'fonts', 'FunnelDisplay-Medium.ttf')
  const spark = file('pixel', 'spark-sticker.png')
  return new ImageResponse(
    (
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          display: 'flex',
          background: '#f2efe8',
          fontFamily: 'Funnel Display',
        }}
      >
        {/* The wordmark, at its own proportions (Wordmark.tsx). */}
        <div
          style={{
            position: 'absolute',
            left: 67,
            top: 72,
            display: 'flex',
            flexDirection: 'column',
            fontSize: 162,
            fontWeight: 500,
            lineHeight: 0.86,
            letterSpacing: '-0.04em',
            color: '#21201d',
          }}
        >
          <div style={{ display: 'flex' }}>{site.firstName}</div>
          <div style={{ display: 'flex' }}>{site.lastName}</div>
        </div>
        <div
          style={{ position: 'absolute', left: 719, top: 297, width: 44, height: 44, borderRadius: 22, background: '#2563eb' }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element -- drawn by next/og, not the browser */}
        <img
          src={`data:image/png;base64,${spark.toString('base64')}`}
          alt=""
          width={234}
          height={247}
          style={{ position: 'absolute', left: 878, top: 64, transform: 'rotate(-8deg)' }}
        />
        <div
          style={{
            position: 'absolute',
            left: 72,
            top: 396,
            display: 'flex',
            flexDirection: 'column',
            fontSize: 48,
            lineHeight: 1.15,
            letterSpacing: '-0.03em',
            color: '#5d5b55',
          }}
        >
          {PERSONAL_LINE.map((l) => (
            <div key={l} style={{ display: 'flex' }}>
              {l}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: 'Funnel Display', data: regular, weight: 400, style: 'normal' },
        { name: 'Funnel Display', data: medium, weight: 500, style: 'normal' },
      ],
    },
  )
}
