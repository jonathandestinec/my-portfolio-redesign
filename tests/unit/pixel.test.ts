import { describe, expect, test } from 'vitest'
import { buildScene, H, W } from '@/lib/pixel/scene'
import { easterSunday, holidayFor, sceneFromQuery, seasonFor, timeOfDay } from '@/lib/pixel/when'

const at = (iso: string) => new Date(iso)

describe('pixel header: which scene', () => {
  test('time of day follows the clock', () => {
    expect(timeOfDay(10)).toBe('day')
    expect(timeOfDay(18)).toBe('sunset')
    expect(timeOfDay(6)).toBe('sunset')
    expect(timeOfDay(22)).toBe('night')
    expect(timeOfDay(2)).toBe('night')
  })

  test('season comes from the time zone, never a location prompt', () => {
    expect(seasonFor('Africa/Lagos', 1, 10)).toBe('harmattan')
    expect(seasonFor('Africa/Lagos', 7, 1)).toBe('rain')
    expect(seasonFor('Europe/Berlin', 1, 10)).toBe('snow')
    expect(seasonFor('Europe/Lisbon', 1, 10)).toBe('none')
    expect(seasonFor('Europe/Berlin', 7, 1)).toBe('none')
    expect(seasonFor('Australia/Sydney', 7, 1)).toBe('none')
  })

  test('holidays are for everyone, wherever they are', () => {
    expect(holidayFor(at('2026-12-25T12:00:00Z'), 'Africa/Lagos')).toBe('christmas')
    expect(holidayFor(at('2026-12-25T12:00:00Z'), 'Asia/Tokyo')).toBe('christmas')
    expect(holidayFor(at('2027-01-01T12:00:00Z'), 'America/New_York')).toBe('newyear')
    expect(holidayFor(at('2027-02-20T12:00:00Z'), 'Africa/Lagos')).toBe('ramadan')
    expect(holidayFor(at('2027-03-28T12:00:00Z'), 'Europe/London')).toBe('easter')
    expect(holidayFor(at('2026-08-12T12:00:00Z'), 'Africa/Lagos')).toBe('none')
  })

  test('Easter is worked out for any year', () => {
    expect(easterSunday(2026)).toEqual({ month: 4, day: 5 })
    expect(easterSunday(2027)).toEqual({ month: 3, day: 28 })
  })

  test('?scene= previews any mix', () => {
    expect(sceneFromQuery('night,snow,christmas')).toEqual({ time: 'night', season: 'snow', holiday: 'christmas' })
    expect(sceneFromQuery('nonsense')).toBeNull()
  })
})

describe('pixel header: drawing', () => {
  test('every mix draws inside the frame', () => {
    for (const time of ['day', 'sunset', 'night'] as const) {
      for (const season of ['none', 'rain', 'harmattan', 'snow'] as const) {
        for (const holiday of ['none', 'christmas', 'ramadan', 'sallah', 'lunar'] as const) {
          const s = buildScene({ time, season, holiday })
          expect(s.base.length).toBeGreaterThan(0)
          for (const [x, y, w] of [...s.base, ...s.layers.flatMap((l) => l.runs)]) {
            expect(x).toBeGreaterThanOrEqual(0)
            expect(y).toBeGreaterThanOrEqual(0)
            expect(x + w).toBeLessThanOrEqual(W)
            expect(y).toBeLessThan(H)
          }
        }
      }
    }
  })

  test('the same scene is drawn the same way every time', () => {
    const a = buildScene({ time: 'night', season: 'none', holiday: 'ramadan' })
    const b = buildScene({ time: 'night', season: 'none', holiday: 'ramadan' })
    expect(a).toEqual(b)
    expect(a.label).toMatch(/Ramadan/)
  })
})
