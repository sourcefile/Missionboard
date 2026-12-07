import { describe, expect, it } from 'vitest'
import {
  balanceOf,
  doneThisPeriod,
  levelOf,
  levelProgress,
  nextPeriodStart,
  periodStart,
  skillXp,
  streakOf,
  suggestCredits,
  timingState,
  validateTask,
  xpForLevel,
} from '../game'

describe('levels', () => {
  it('uses growing thresholds', () => {
    expect([1, 2, 3, 4].map(xpForLevel)).toEqual([100, 300, 600, 1000])
    expect(levelOf(0)).toBe(0)
    expect(levelOf(99)).toBe(0)
    expect(levelOf(100)).toBe(1)
    expect(levelOf(650)).toBe(3)
  })
  it('reports progress inside a level', () => {
    expect(levelProgress(200)).toMatchObject({ level: 1, floor: 100, next: 300, pct: 50 })
  })
})

describe('credits and XP', () => {
  const completions = [
    {
      credits: 20,
      xp: [
        { skillId: 1, amount: 30 },
        { skillId: 2, amount: 10 },
      ],
    },
    { credits: 15, xp: [{ skillId: 1, amount: 5 }] },
  ]
  it('adds up payouts minus spending', () => {
    expect(balanceOf(completions, [{ cost: 10 }])).toBe(25)
  })
  it('sums XP per skill', () => {
    expect(Object.fromEntries(skillXp(completions))).toEqual({ 1: 35, 2: 10 })
  })
  it('suggests credits from time', () => {
    expect(suggestCredits('duration', 60)).toBe(30)
    expect(suggestCredits('duration', 4)).toBe(5)
    expect(suggestCredits('extra', 0)).toBe(10)
    expect(suggestCredits('daily', 0)).toBe(10)
    expect(suggestCredits('weekly', 90)).toBe(45)
  })
})

describe('daily and weekly periods', () => {
  // Thursday 26 Nov 2026, 12:00 local time
  const thu = new Date(2026, 10, 26, 12, 0)
  const at = (d: number, h = 9) => new Date(2026, 10, d, h, 0).toISOString()

  it('finds the start of the day and of the week', () => {
    expect(periodStart('daily', thu)).toEqual(new Date(2026, 10, 26))
    expect(periodStart('weekly', thu)).toEqual(new Date(2026, 10, 23)) // Monday
    expect(periodStart('weekly', thu, 0)).toEqual(new Date(2026, 10, 22)) // Sunday start
    expect(periodStart('weekly', new Date(2026, 10, 23, 0, 0))).toEqual(new Date(2026, 10, 23))
    expect(nextPeriodStart('weekly', thu)).toEqual(new Date(2026, 10, 30))
    expect(nextPeriodStart('daily', thu)).toEqual(new Date(2026, 10, 27))
  })

  it('refreshes a daily mission at midnight', () => {
    expect(doneThisPeriod('daily', [at(26, 8)], thu)).toBe(true)
    expect(doneThisPeriod('daily', [at(25, 23)], thu)).toBe(false)
  })

  it('refreshes a weekly mission on the first day of the week', () => {
    expect(doneThisPeriod('weekly', [at(23, 8)], thu)).toBe(true) // Monday this week
    expect(doneThisPeriod('weekly', [at(22, 20)], thu)).toBe(false) // last Sunday
    expect(doneThisPeriod('weekly', [at(22, 20)], thu, 0)).toBe(true) // if weeks start on Sunday
  })

  it('counts streaks without breaking on an unfinished current period', () => {
    expect(streakOf('daily', [at(25), at(24), at(23), at(21)], thu)).toBe(3)
    expect(streakOf('daily', [at(26), at(25), at(24)], thu)).toBe(3)
    expect(streakOf('daily', [at(24)], thu)).toBe(0)
    expect(streakOf('weekly', [at(24), at(17), at(10), at(1)], thu)).toBe(3)
    expect(streakOf('daily', [], thu)).toBe(0)
  })
})

describe('timing', () => {
  const now = new Date(2026, 10, 26, 12, 0)
  const win = (s: number, e: number) => ({
    kind: 'window' as const,
    day: null,
    done: false,
    start: new Date(2026, 10, 26, s).toISOString(),
    end: new Date(2026, 10, 26, e).toISOString(),
  })
  it('classifies time windows', () => {
    expect(timingState(win(9, 10), now)).toBe('overdue')
    expect(timingState(win(11, 13), now)).toBe('active')
    expect(timingState(win(15, 16), now)).toBe('today')
  })
  it('classifies planned days', () => {
    const d = (day: string) => ({
      kind: 'duration' as const,
      day,
      start: null,
      end: null,
      done: false,
    })
    expect(timingState(d('2026-11-25'), now)).toBe('overdue')
    expect(timingState(d('2026-11-26'), now)).toBe('today')
    expect(timingState(d('2026-11-30'), now)).toBe('upcoming')
  })
  it('never flags extra or finished missions', () => {
    expect(
      timingState({ kind: 'extra', day: null, start: null, end: null, done: false }, now),
    ).toBe('none')
    expect(timingState({ ...win(9, 10), done: true }, now)).toBe('none')
  })
})

describe('validateTask', () => {
  const base = { title: 'Write report', kind: 'duration', credits: 20, durationMin: 45, xp: [] }
  it('accepts a valid duration mission', () => {
    const r = validateTask(base)
    expect(r.ok && r.value).toMatchObject({ title: 'Write report', durationMin: 45, start: null })
  })
  it('rejects a window that ends before it starts', () => {
    const r = validateTask({
      ...base,
      kind: 'window',
      start: '2026-11-26T10:00:00Z',
      end: '2026-11-26T09:00:00Z',
    })
    expect(r.ok).toBe(false)
  })
  it('allows at most three skills, each once', () => {
    const xp = [1, 2, 3, 4].map((skillId) => ({ skillId, amount: 5 }))
    expect(validateTask({ ...base, xp }).ok).toBe(false)
    expect(
      validateTask({
        ...base,
        xp: [
          { skillId: 1, amount: 5 },
          { skillId: 1, amount: 5 },
        ],
      }).ok,
    ).toBe(false)
    expect(validateTask({ ...base, xp: xp.slice(0, 3) }).ok).toBe(true)
  })
  it('rejects unknown skills', () => {
    expect(validateTask({ ...base, xp: [{ skillId: 9, amount: 5 }] }, new Set([1])).ok).toBe(false)
  })
  it('accepts daily and weekly missions with an optional duration', () => {
    const d = validateTask({ title: 'Stretch', kind: 'daily', credits: 5, xp: [] })
    expect(d.ok && d.value).toMatchObject({
      kind: 'daily',
      durationMin: null,
      day: null,
      start: null,
    })
    const w = validateTask({
      title: 'Plan week',
      kind: 'weekly',
      credits: 20,
      durationMin: 30,
      day: '2026-11-26',
      xp: [],
    })
    expect(w.ok && w.value).toMatchObject({ kind: 'weekly', durationMin: 30, day: null })
    expect(validateTask({ title: 'x', kind: 'daily', credits: 5, durationMin: 0, xp: [] }).ok).toBe(
      false,
    )
  })
  it("drops scheduling fields that don't belong to the type", () => {
    const r = validateTask({
      ...base,
      kind: 'weekly',
      day: '2026-11-26',
      start: '2026-11-26T10:00:00Z',
    })
    expect(r.ok && r.value).toMatchObject({ day: null, start: null })
  })
  it('lets weekly missions have a preferred day of the week', () => {
    const r = validateTask({ ...base, kind: 'weekly', weekday: 3 })
    expect(r.ok && r.value).toMatchObject({ weekday: 3 })
    const none = validateTask({ ...base, kind: 'weekly', weekday: '' })
    expect(none.ok && none.value).toMatchObject({ weekday: null })
    expect(validateTask({ ...base, kind: 'weekly', weekday: 7 }).ok).toBe(false)
    const daily = validateTask({ ...base, kind: 'daily', weekday: 3 })
    expect(daily.ok && daily.value).toMatchObject({ weekday: null })
  })
  it('lets extra missions and operations have a plan day and an estimate', () => {
    const r = validateTask({ ...base, kind: 'extra', durationMin: 90, day: '2026-12-08' })
    expect(r.ok && r.value).toMatchObject({ durationMin: 90, day: '2026-12-08' })
    const empty = validateTask({ ...base, kind: 'extra', durationMin: '', day: '' })
    expect(empty.ok && empty.value).toMatchObject({ durationMin: null, day: null })
    expect(validateTask({ ...base, kind: 'extra', durationMin: 0 }).ok).toBe(false)
    expect(validateTask({ ...base, kind: 'extra', day: '8 Dec' }).ok).toBe(false)
  })
})
