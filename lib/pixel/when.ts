import type { Holiday, SceneKey, Season, TimeOfDay } from './scene'

/**
 * Works out which scene a visitor sees, from their own clock and time zone
 * only. Nobody is asked for their location.
 */

export const DEFAULT_SCENE: SceneKey = { time: 'night', season: 'none', holiday: 'none' }

/** Day from 7, sunset from 5 to 7 (morning and evening), night after 7 pm. */
export function timeOfDay(hour: number): TimeOfDay {
  if (hour >= 7 && hour < 17) return 'day'
  if ((hour >= 17 && hour < 19) || (hour >= 5 && hour < 7)) return 'sunset'
  return 'night'
}

const WEST_AFRICA = new Set([
  'Africa/Lagos', 'Africa/Accra', 'Africa/Abidjan', 'Africa/Dakar', 'Africa/Bamako', 'Africa/Niamey',
  'Africa/Ouagadougou', 'Africa/Lome', 'Africa/Porto-Novo', 'Africa/Ndjamena', 'Africa/Douala', 'Africa/Conakry',
  'Africa/Freetown', 'Africa/Monrovia', 'Africa/Banjul', 'Africa/Bissau', 'Africa/Nouakchott', 'Africa/Malabo',
])
const MONSOON = new Set(['Asia/Kolkata', 'Asia/Calcutta', 'Asia/Dhaka', 'Asia/Kathmandu', 'Asia/Karachi', 'Asia/Yangon'])
/** Places where it reliably snows in winter. Only northern ones: the south rarely sees snow in towns. */
const SNOWY = [
  /^Europe\/(?!Lisbon|Madrid|Gibraltar|Rome|Athens|Malta|Nicosia|Monaco|Vatican|San_Marino|Andorra|Istanbul)/,
  /^America\/(Toronto|Montreal|New_York|Chicago|Detroit|Denver|Edmonton|Winnipeg|Regina|Halifax|St_Johns|Anchorage|Juneau|Boise|Moncton|Whitehorse|Yellowknife|Indiana\/|Kentucky\/|North_Dakota\/)/,
  /^Asia\/(Tokyo|Seoul|Sapporo|Harbin|Almaty|Bishkek|Ulaanbaatar|Novosibirsk|Yekaterinburg|Omsk|Krasnoyarsk|Irkutsk|Yakutsk|Vladivostok|Magadan|Tbilisi|Yerevan)/,
  /^(Canada|US)\//,
]

export function seasonFor(timeZone: string, month: number, day: number): Season {
  if (WEST_AFRICA.has(timeZone)) {
    if (month === 12 || month <= 2 || (month === 11 && day >= 20)) return 'harmattan'
    if (month >= 4 && month <= 10) return 'rain'
    return 'none'
  }
  if (MONSOON.has(timeZone)) return month >= 6 && month <= 9 ? 'rain' : 'none'
  if (SNOWY.some((re) => re.test(timeZone)) && (month === 12 || month <= 2)) return 'snow'
  return 'none'
}

/** Month and day in another calendar, or null when the browser lacks it. */
function calendarParts(date: Date, calendar: string, timeZone: string): { month: string; day: number } | null {
  try {
    const parts = new Intl.DateTimeFormat(`en-u-ca-${calendar}`, { timeZone, month: 'numeric', day: 'numeric' }).formatToParts(date)
    const month = parts.find((x) => x.type === 'month')?.value
    const day = Number(parts.find((x) => x.type === 'day')?.value)
    if (!month || !day) return null
    return { month, day }
  } catch {
    return null
  }
}

/** Western Easter Sunday (anonymous Gregorian algorithm). */
export function easterSunday(year: number): { month: number; day: number } {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31)
  const day = ((h + l - 7 * m + 114) % 31) + 1
  return { month, day }
}

/** Main day of Diwali. Its calendar isn't built into browsers, so it is a short list. */
const DIWALI: Record<number, string> = {
  2026: '11-08', 2027: '10-29', 2028: '10-17', 2029: '11-05', 2030: '10-26',
}

const dayNumber = (y: number, m: number, d: number) => Math.floor(Date.UTC(y, m - 1, d) / 86_400_000)

export function holidayFor(date: Date, timeZone: string): Holiday {
  const local = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(date)
  const y = Number(local.find((x) => x.type === 'year')?.value)
  const m = Number(local.find((x) => x.type === 'month')?.value)
  const d = Number(local.find((x) => x.type === 'day')?.value)
  const today = dayNumber(y, m, d)

  if (m === 12 && d >= 24 && d <= 26) return 'christmas'
  if ((m === 12 && d === 31) || (m === 1 && d === 1)) return 'newyear'

  const hijri = calendarParts(date, 'islamic-umalqura', timeZone)
  if (hijri) {
    const hm = parseInt(hijri.month, 10)
    if ((hm === 10 && hijri.day <= 3) || (hm === 12 && hijri.day >= 10 && hijri.day <= 13)) return 'sallah'
  }

  const e = easterSunday(y)
  const easter = dayNumber(y, e.month, e.day)
  if (today >= easter - 2 && today <= easter + 1) return 'easter'

  const diwali = DIWALI[y]
  if (diwali) {
    const [dm, dd] = diwali.split('-').map(Number)
    if (Math.abs(today - dayNumber(y, dm, dd)) <= 1) return 'diwali'
  }

  const chinese = calendarParts(date, 'chinese', timeZone)
  if (chinese && chinese.month === '1' && chinese.day <= 3) return 'lunar'

  if (hijri && parseInt(hijri.month, 10) === 9) return 'ramadan'
  return 'none'
}

export function sceneFor(date: Date, timeZone: string): SceneKey {
  const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone, hour: 'numeric', hourCycle: 'h23' }).format(date))
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone, month: 'numeric', day: 'numeric' }).formatToParts(date)
  const month = Number(parts.find((x) => x.type === 'month')?.value)
  const day = Number(parts.find((x) => x.type === 'day')?.value)
  return {
    time: timeOfDay(hour),
    season: seasonFor(timeZone, month, day),
    holiday: holidayFor(date, timeZone),
  }
}

const TIMES: TimeOfDay[] = ['day', 'sunset', 'night']
const SEASONS: Season[] = ['none', 'rain', 'harmattan', 'snow']
const HOLIDAYS: Holiday[] = ['none', 'christmas', 'newyear', 'easter', 'ramadan', 'sallah', 'diwali', 'lunar']

/** "?scene=night,snow,christmas" previews any mix. Unknown words are ignored. */
export function sceneFromQuery(q: string | null): Partial<SceneKey> | null {
  if (!q) return null
  const out: Partial<SceneKey> = {}
  for (const w of q.toLowerCase().split(/[,\s]+/)) {
    if ((TIMES as string[]).includes(w)) out.time = w as TimeOfDay
    else if ((SEASONS as string[]).includes(w)) out.season = w as Season
    else if ((HOLIDAYS as string[]).includes(w)) out.holiday = w as Holiday
  }
  return Object.keys(out).length ? out : null
}
