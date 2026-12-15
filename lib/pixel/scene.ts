/**
 * The pixel header: a 150 x 30 cell night river with palms and a house, drawn
 * as SVG rects. Three layers stack: time of day, the season where the visitor
 * is, and any holiday that is on. Same seed every time, so the server and the
 * browser draw the same picture.
 */

export type TimeOfDay = 'day' | 'sunset' | 'night'
export type Season = 'none' | 'rain' | 'harmattan' | 'snow'
export type Holiday = 'none' | 'christmas' | 'newyear' | 'easter' | 'ramadan' | 'sallah' | 'diwali' | 'lunar'
export type SceneKey = { time: TimeOfDay; season: Season; holiday: Holiday }

/** x, y, width, colour: one horizontal run of cells. */
export type Run = [number, number, number, string]
export type Scene = {
  base: Run[]
  /** Moving parts, keyed by the CSS class that animates them. */
  layers: { cls: string; runs: Run[] }[]
  label: string
}

export const W = 150
export const H = 30

type Palette = {
  sky: string[]; far: string; mid: string; bank: string; river: [string, string]; tree: string
  body: string | null; glow: string; refl: string; rip: string; cloud: string
  wall: string; shade: string; roof: string; roofEdge: string; win: string; door: string; step: string
}

const PAL: Record<TimeOfDay, Palette> = {
  night: {
    sky: ['#0a122b', '#0f1c47', '#162b6c', '#1e3a8f', '#2949ad'], far: '#142659', mid: '#0f1c45', bank: '#0a1433',
    river: ['#0d1a44', '#0b1639'], tree: '#050b1f', body: '#f2efe8', glow: '#3a57b5', refl: '#c9d3ff', rip: '#2b48a8',
    cloud: '#2a4290', wall: '#14234f', shade: '#101c42', roof: '#070e26', roofEdge: '#0b1534', win: '#f3e6a3',
    door: '#0a1230', step: '#0f1b40',
  },
  day: {
    sky: ['#8fb8ea', '#a3c4ee', '#b7d1f1', '#c9ddf3', '#d9e7f4'], far: '#7fa77f', mid: '#5c8a63', bank: '#456f4d',
    river: ['#5b8fcb', '#4c80bd'], tree: '#2c4a33', body: '#fff6d6', glow: '#e9eefa', refl: '#e8f1ff', rip: '#7aa6dc',
    cloud: '#ffffff', wall: '#e9dfcf', shade: '#d4c7b2', roof: '#5f6f7e', roofEdge: '#7b8b99', win: '#3f5d7d',
    door: '#6b4a33', step: '#bfb19b',
  },
  sunset: {
    sky: ['#2b2d66', '#4d3a7a', '#8a4f86', '#c27391', '#e7a3a0'], far: '#5a3e72', mid: '#3f2b58', bank: '#2b1d40',
    river: ['#5a3d70', '#4a3262'], tree: '#1a1128', body: '#ffe3c2', glow: '#e7a3a0', refl: '#ffd6c4', rip: '#7b5390',
    cloud: '#d98f9f', wall: '#4a3460', shade: '#3c2a50', roof: '#241833', roofEdge: '#33244a', win: '#ffd9a8',
    door: '#1f142e', step: '#3a2a4e',
  },
}

const SNOW = '#eef2f8'
const HAZE = '#d9c9a8'

function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hex(c: string): number[] {
  const h = c.replace('#', '')
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
}
function mix(a: string, b: string, t: number): string {
  const A = hex(a)
  const B = hex(b)
  return '#' + A.map((v, i) => Math.round(v * (1 - t) + B[i] * t).toString(16).padStart(2, '0')).join('')
}

const farHill = (x: number) => Math.floor(17 + 2.2 * Math.sin(x / 9) + 1.4 * Math.sin(x / 4.3 + 1))
const midHill = (x: number) => Math.floor(19.5 + 1.8 * Math.sin(x / 13 + 2) + 0.8 * Math.sin(x / 3.1))
const bankTop = (x: number) => 22 + (Math.floor(x / 7) % 3 === 0 ? 1 : 0)

const PALMS: [number, number, number][] = [
  [10, 9, 2], [16, 12, -1], [36, 11, 1], [132, 8, -2], [140, 11, 1], [88, 13, 1],
]
const FRONDS: [number, number][] = [
  [-1, -1], [-2, -1], [-3, -1], [-4, 0], [-5, 0], [-6, 1], [-7, 2], [1, -1], [2, -1], [3, -1], [4, 0], [5, 0], [6, 1], [7, 2],
  [-1, 0], [-2, 1], [-3, 2], [-4, 3], [-4, 4], [1, 0], [2, 1], [3, 2], [4, 3], [4, 4],
  [-1, -2], [-2, -3], [-3, -3], [-4, -3], [1, -2], [2, -3], [3, -3], [4, -3], [0, -1], [0, 0], [-1, 1], [1, 1],
]
const HX = 96 // the house runs x 96..111

/** Cells to runs: one rect per same-coloured stretch of a row. */
function toRuns(cells: Map<string, string>): Run[] {
  const rows = new Map<number, [number, string][]>()
  cells.forEach((c, k) => {
    const [x, y] = k.split(',').map(Number)
    if (!rows.has(y)) rows.set(y, [])
    rows.get(y)!.push([x, c])
  })
  const out: Run[] = []
  rows.forEach((row, y) => {
    row.sort((a, b) => a[0] - b[0])
    let i = 0
    while (i < row.length) {
      const [x0, c] = row[i]
      let j = i + 1
      while (j < row.length && row[j][1] === c && row[j][0] === row[j - 1][0] + 1) j++
      out.push([x0, y, j - i, c])
      i = j
    }
  })
  return out
}

export function buildScene({ time, season, holiday }: SceneKey): Scene {
  const r = rng(7)
  const p: Palette = { ...PAL[time] }
  if (season === 'rain') {
    Object.assign(p, {
      sky: ['#5d6b7e', '#6a788b', '#778598', '#8592a4', '#929fb0'], far: '#5e7a68', mid: '#4a6754', bank: '#3a5644',
      river: ['#4d6680', '#435b74'], cloud: '#4f5c6e', body: null,
    })
  }
  const g: string[][] = Array.from({ length: H }, () => new Array<string>(W).fill(''))
  const put = (x: number, y: number, c: string) => {
    if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = c
  }
  const layers: Record<string, Map<string, string>> = {}
  const add = (cls: string, x: number, y: number, c: string) => {
    if (x < 0 || x >= W || y < 0 || y >= H) return
    if (!layers[cls]) layers[cls] = new Map()
    layers[cls].set(`${x},${y}`, c)
  }
  const top = (x: number, y: number, c: string) => add('px-top', x, y, c)

  // Sky in bands, dithered where they meet.
  const starts = [0, 4, 8, 12, 15]
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let c = p.sky[0]
      starts.forEach((y0, i) => {
        if (y >= y0) c = p.sky[i]
        if (y === y0 - 1 && (x + y) % 2 === 0) c = p.sky[i]
      })
      g[y][x] = c
    }
  }

  // Moon or sun. Ramadan and Sallah nights get a crescent.
  const [mx, my] = time === 'sunset' ? [75, 15] : [121, 6]
  const crescent = time === 'night' && (holiday === 'ramadan' || holiday === 'sallah')
  if (p.body) {
    const R = time === 'day' ? 3.2 : 3.6
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const d = Math.hypot(x - mx, y - my)
        if (d <= R) {
          if (crescent && Math.hypot(x - mx - 1.6, y - my + 1) <= 3.3) continue
          g[y][x] = p.body
        } else if (d <= R + 1 && (x + y) % 2 === 0 && !crescent) g[y][x] = p.glow
      }
    }
    if (time === 'night' && !crescent) for (const [x, y] of [[120, 5], [122, 7], [123, 5]]) put(x, y, '#d6d0c2')
    if (crescent && holiday === 'ramadan') for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) put(126 + dx, 4 + dy, '#fff3c4')
  }

  // Hills, bank and river.
  const snow = season === 'snow'
  for (let x = 0; x < W; x++) {
    const h = farHill(x)
    for (let y = h; y < H; y++) g[y][x] = p.far
    if (snow) put(x, h, '#e9eef7')
  }
  for (let x = 0; x < W; x++) {
    const h = midHill(x)
    for (let y = h; y < H; y++) g[y][x] = p.mid
    if (snow && x % 4 === 0) put(x, h, '#dfe6f2')
  }
  for (let x = 0; x < W; x++) for (let y = bankTop(x); y < H; y++) g[y][x] = snow ? '#cdd7e8' : p.bank
  for (let y = 24; y < H; y++) {
    for (let x = 0; x < W; x++) {
      g[y][x] = y < 27 ? p.river[0] : p.river[1]
      if (snow && (x * 7 + y * 3) % 11 === 0) g[y][x] = '#3d5aa8'
    }
  }

  // Mosque on the far hill for Ramadan and Sallah.
  if (holiday === 'ramadan' || holiday === 'sallah') {
    const m0 = 52
    const base = farHill(m0)
    const mc = season === 'rain' ? '#7d8a99' : time === 'day' ? '#cfc6b4' : time === 'sunset' ? '#3a2a55' : '#0b1640'
    for (let y = base - 4; y <= base; y++) for (let x = m0 - 5; x <= m0 + 5; x++) put(x, y, mc)
    for (let y = base - 9; y < base - 4; y++) {
      for (let x = m0 - 5; x <= m0 + 5; x++) if (Math.hypot(x - m0, (y - (base - 4)) * 1.15) <= 4.6) put(x, y, mc)
    }
    put(m0, base - 10, mc)
    put(m0, base - 11, mc)
    for (let y = base - 13; y <= base; y++) {
      put(m0 + 8, y, mc)
      put(m0 + 9, y, mc)
    }
    for (let x = m0 + 7; x <= m0 + 10; x++) put(x, base - 9, mc)
    put(m0 + 8, base - 14, mc)
    put(m0 + 9, base - 14, mc)
    put(m0 + 8, base - 15, mc)
    if (time !== 'day') {
      for (const x of [m0 - 3, m0 - 1, m0 + 1, m0 + 3]) top(x, base - 2, '#f5c46a')
      top(m0 + 8, base - 11, '#f5c46a')
      top(m0 + 9, base - 11, '#f5c46a')
    }
  }

  // The house: walls, roof, two windows, a door and a step.
  for (let y = 17; y < 23; y++) for (let x = HX; x < HX + 16; x++) put(x, y, x < HX + 14 ? p.wall : p.shade)
  for (let i = 0; i < 4; i++) for (let x = HX - 2 + (3 - i); x < HX + 18 - (3 - i); x++) put(x, 13 + i, snow ? SNOW : p.roof)
  if (!snow) for (let x = HX - 1; x < HX + 17; x++) put(x, 16, p.roofEdge)
  for (const wx of [HX + 2, HX + 10]) for (let dx = 0; dx < 2; dx++) for (let dy = 0; dy < 2; dy++) put(wx + dx, 18 + dy, p.win)
  for (let y = 19; y < 23; y++) for (let x = HX + 6; x < HX + 8; x++) put(x, y, p.door)
  if (time !== 'day') put(HX + 7, 21, p.win)
  for (let x = HX + 5; x < HX + 9; x++) put(x, 23, p.step)

  // Trees: palms, or snowy pines where it snows.
  const tops: [number, number][] = []
  for (const [px, t0, lean] of PALMS) {
    if (snow) {
      const t = t0 + 1
      for (let y = t; y < 23; y++) {
        const w = Math.floor((y - t) / 2)
        for (let x = px - w; x <= px + w; x++) put(x, y, '#0b2a26')
        if ((y - t) % 2 === 0 && w > 0) {
          put(px - w, y, SNOW)
          put(px + w, y, SNOW)
        }
      }
      put(px, t, SNOW)
      tops.push([px, t])
    } else {
      for (let y = t0; y < 23; y++) put(px + Math.trunc((lean * (23 - y)) / (23 - t0)), y, p.tree)
      const tx = px + lean
      for (const [dx, dy] of FRONDS) put(tx + dx, t0 + dy, p.tree)
      tops.push([tx, t0])
    }
  }

  // Stars, in three groups that twinkle out of step.
  if (time === 'night' && season !== 'rain') {
    const sky = new Set(p.sky)
    for (let i = 0; i < 34; i++) {
      let x = 0
      let y = 0
      do {
        x = Math.floor(r() * W)
        y = Math.floor(r() * 14)
      } while (!(Math.hypot(x - mx, y - my) > 7 && sky.has(g[y][x])))
      const c = ['#e4e9ff', '#aebcff', '#ffffff'][Math.floor(r() * 3)]
      add(`px-tw px-tw${(i % 3) + 1}`, x, y, c)
    }
  }
  // Moon or sun on the water, two frames that swap.
  if (p.body && !snow) {
    for (let y = 24; y < H; y++) {
      const half = 1 + Math.floor((y - 24) / 2)
      for (let x = mx - half; x <= mx + half; x++) add((x + y) % 2 === 0 ? 'px-f1' : 'px-f2', x, y, p.refl)
    }
  }
  for (let i = 0; i < 26; i++) {
    const x = Math.floor(r() * (W - 4))
    const y = 24 + Math.floor(r() * (H - 24))
    const w = [2, 3, 4][Math.floor(r() * 3)]
    for (let k = 0; k < w; k++) add('px-rip', x + k, y, p.rip)
  }
  const clouds: [number, number][] =
    season === 'rain' ? [[8, 1], [34, 3], [60, 1], [88, 3], [118, 1], [138, 2]] : time === 'day' ? [[30, 3], [62, 6], [96, 2]] : [[30, 3]]
  for (const [cx, cy] of clouds) {
    for (const [dx, dy, w] of [[2, 0, 6], [0, 1, 11], [1, 2, 8]]) for (let k = 0; k < w; k++) add('px-cloud', cx + dx + k, cy + dy, p.cloud)
  }
  if (time === 'night' && season === 'none' && holiday === 'none') {
    for (const [x, y] of [[22, 20], [44, 18], [70, 21], [112, 17], [146, 19]]) add('px-ff', x, y, '#d9f2a6')
  }

  // Season extras.
  if (season === 'rain') {
    for (let i = 0; i < 90; i++) {
      const x = Math.floor(r() * W)
      const y = 4 + Math.floor(r() * 22)
      add('px-fall', x, y, '#c3cddb')
      add('px-fall', x - 1, y + 1, '#a9b6c8')
    }
  }
  if (snow) for (let i = 0; i < 70; i++) add('px-fall px-fall--slow', Math.floor(r() * W), Math.floor(r() * 28), '#ffffff')

  // Holidays, for everyone.
  const night = time !== 'day'
  if (holiday === 'christmas') {
    const cols = ['#e5484d', '#3fb950', '#f5d90a', '#4c8dff']
    let i = 0
    for (let x = HX - 1; x < HX + 17; x += 2) add(`px-tw px-tw${(i % 3) + 1}`, x, 17, cols[i++ % 4])
    const tx = HX + 21
    for (let y = 16; y < 23; y++) {
      const w = Math.floor((y - 16) / 2)
      for (let x = tx - w; x <= tx + w; x++) top(x, y, night ? '#14472a' : '#1f6b3a')
    }
    top(tx, 23, '#5a3e2b')
    top(tx, 15, '#f5d90a')
    top(tx - 1, 19, '#e5484d')
    top(tx + 1, 21, '#f5d90a')
    top(tx + 2, 22, '#4c8dff')
    top(tx, 18, '#ffffff')
  }
  if (holiday === 'newyear') {
    const bursts: [number, number, string, string][] = [[40, 6, '#f2a7c7', 'px-tw1'], [70, 4, '#a9c4ff', 'px-tw2'], [58, 9, '#f5d90a', 'px-tw3']]
    for (const [cx, cy, c, k] of bursts) {
      for (let a = 0; a < 8; a++) {
        const ang = (a * Math.PI) / 4
        for (const rr of [2, 3, 4]) {
          if (rr === 4 && a % 2) continue
          add(`px-tw ${k}`, cx + Math.round(rr * Math.cos(ang)), cy + Math.round(rr * Math.sin(ang)), c)
        }
      }
      add(`px-tw ${k}`, cx, cy, '#ffffff')
    }
  }
  if (holiday === 'ramadan') {
    for (const lx of [HX, HX + 4, HX + 8, HX + 13]) {
      const cells: [number, number, string][] = [
        [0, 17, '#5a4520'], [1, 17, '#5a4520'], [0, 18, '#f5c46a'], [1, 18, '#ffe7a3'], [0, 19, '#e8a93e'],
        [1, 19, '#f5c46a'], [0, 20, '#f5c46a'], [1, 20, '#e8a93e'], [0, 21, '#5a4520'],
      ]
      for (const [dx, y, c] of cells) top(lx + dx, y, c)
    }
  }
  if (holiday === 'sallah') {
    const cols = ['#1f8a4c', '#ffffff', '#4c8dff', '#f2a7c7', '#f5d90a']
    for (const [a, b] of [[tops[1], tops[2]], [tops[3], tops[4]]]) {
      const [x1, y1] = a
      const [x2, y2] = b
      const n = Math.abs(x2 - x1)
      for (let i = 1; i < n; i++) {
        const x = Math.min(x1, x2) + i
        const y = Math.floor(y1 + ((y2 - y1) * i) / n + 2 + 2 * Math.sin((Math.PI * i) / n))
        top(x, y, night ? '#6b7aa8' : '#b8b2a6')
        if (i % 3 === 0) {
          const c = cols[Math.floor(i / 3) % 5]
          top(x, y + 1, c)
          top(x, y + 2, c)
        }
      }
    }
  }
  if (holiday === 'diwali') {
    let i = 0
    for (let x = 6; x < W; x += 9) {
      const yb = bankTop(x)
      add(`px-tw px-tw${(i++ % 3) + 1}`, x, yb - 2, '#ffe08a')
      top(x, yb - 1, '#ffb347')
      for (const dx of [-1, 0, 1]) top(x + dx, yb, '#a0522d')
    }
  }
  if (holiday === 'lunar') {
    for (const [tx, ty] of [...tops.slice(0, 3), ...tops.slice(3, 5)]) {
      for (const lx of [tx - 4, tx + 4]) {
        const cells: [number, number, string][] = [
          [0, 5, '#3a1010'], [-1, 6, '#e5484d'], [0, 6, '#ff6b6b'], [1, 6, '#e5484d'],
          [-1, 7, '#e5484d'], [0, 7, '#e5484d'], [1, 7, '#e5484d'], [0, 8, '#f5d90a'],
        ]
        for (const [dx, dy, c] of cells) top(lx + dx, ty + dy, c)
      }
    }
  }
  if (holiday === 'easter') {
    const cols = ['#f2a7c7', '#c9b6f2', '#fff3a6', '#ffffff', '#a9d8ff']
    for (let x = 3; x < W; x += 5) top(x, bankTop(x) - 1, cols[Math.floor(x / 5) % 5])
  }

  // Harmattan: a warm dust haze over everything, lighter at night.
  const haze = (c: string, y: number) => {
    if (season !== 'harmattan') return c
    const t = (y < 22 ? 0.42 : 0.25) * (time === 'night' ? 0.45 : 1)
    return mix(c, HAZE, t)
  }
  const baseCells = new Map<string, string>()
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) baseCells.set(`${x},${y}`, haze(g[y][x], y))
  const outLayers = Object.keys(layers).map((cls) => {
    const m = new Map<string, string>()
    layers[cls].forEach((c, k) => m.set(k, season === 'harmattan' ? mix(c, HAZE, 0.35) : c))
    return { cls, runs: toRuns(m) }
  })
  return { base: toRuns(baseCells), layers: outLayers, label: describe({ time, season, holiday }) }
}

const HOLIDAY_WORDS: Record<Holiday, string> = {
  none: '',
  christmas: ', with Christmas lights on the house and a small tree',
  newyear: ', with New Year fireworks',
  easter: ', with Easter flowers along the bank',
  ramadan: ', with a crescent moon, lanterns on the house and a mosque on the hill for Ramadan',
  sallah: ', with bunting and a mosque on the hill for Sallah',
  diwali: ', with Diwali lamps along the bank',
  lunar: ', with red lanterns in the palms for Lunar New Year',
}
function describe({ time, season, holiday }: SceneKey): string {
  const when = time === 'day' ? 'by day' : time === 'sunset' ? 'at sunset' : 'at night'
  const weather = season === 'rain' ? ' in the rain' : season === 'harmattan' ? ' in harmattan haze' : season === 'snow' ? ' in the snow' : ''
  const trees = season === 'snow' ? 'pine trees' : 'palm trees'
  return `Pixel scene: ${trees} and a house by a river ${when}${weather}${HOLIDAY_WORDS[holiday]}`
}
