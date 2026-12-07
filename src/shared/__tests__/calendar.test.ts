import { describe, expect, it } from 'vitest'
import { dayKey, monthWeeks, planDay } from '../calendar'
import { type Task } from '../game'

const task = (t: Partial<Task> & Pick<Task, 'id' | 'kind'>): Task => ({
  title: `Mission ${t.id}`,
  credits: 10,
  durationMin: null,
  day: null,
  start: null,
  end: null,
  xp: [],
  subtasks: [],
  done: false,
  doneAt: null,
  streak: 0,
  createdAt: '2026-12-01T10:00:00Z',
  ...t,
})

const today = new Date(2026, 11, 7, 12, 0) // Monday 7 December 2026
const tuesday = new Date(2026, 11, 8)

describe('calendar grid', () => {
  it('covers the month in whole weeks from the first day of the week', () => {
    const weeks = monthWeeks(2026, 11, 1)
    expect(weeks).toHaveLength(5)
    expect(dayKey(weeks[0]![0]!)).toBe('2026-11-30')
    expect(dayKey(weeks[4]![6]!)).toBe('2027-01-03')
    expect(dayKey(monthWeeks(2026, 11, 0)[0]![0]!)).toBe('2026-11-29')
  })
})

describe('room left in a day', () => {
  it('counts planned missions against an 8-hour working day', () => {
    const plan = planDay(
      [
        task({ id: 1, kind: 'duration', durationMin: 120, day: '2026-12-08' }),
        task({ id: 2, kind: 'extra', durationMin: 60, day: '2026-12-08', done: true }),
        task({ id: 3, kind: 'operation', day: '2026-12-08' }),
        task({ id: 4, kind: 'duration', durationMin: 600, day: '2026-12-09' }),
        task({ id: 5, kind: 'extra' }),
      ],
      tuesday,
      today,
    )
    expect(plan.entries.map((e) => e.task.id)).toEqual([1, 2, 3])
    expect(plan).toMatchObject({ usedMinutes: 180, leftPct: 63, overMinutes: 0 })
    expect(plan.unestimatedCount).toBe(1)
  })

  it('reports overbooked days at 0% with the time over', () => {
    const plan = planDay(
      [task({ id: 1, kind: 'duration', durationMin: 600, day: '2026-12-08' })],
      tuesday,
      today,
    )
    expect(plan).toMatchObject({ leftPct: 0, overMinutes: 120 })
  })

  it('splits fixed-time missions over midnight and lists them by start', () => {
    const late = task({
      id: 1,
      kind: 'window',
      start: new Date(2026, 11, 8, 23, 0).toISOString(),
      end: new Date(2026, 11, 9, 1, 30).toISOString(),
    })
    const early = task({
      id: 2,
      kind: 'window',
      start: new Date(2026, 11, 8, 9, 0).toISOString(),
      end: new Date(2026, 11, 8, 10, 0).toISOString(),
    })
    expect(
      planDay([late, early], tuesday, today).entries.map((e) => [e.task.id, e.minutes]),
    ).toEqual([
      [2, 60],
      [1, 60],
    ])
    expect(planDay([late], new Date(2026, 11, 9), today).usedMinutes).toBe(90)
  })

  it('puts daily missions on every day from today, and weekly ones on none', () => {
    const tasks = [
      task({ id: 1, kind: 'daily', durationMin: 30 }),
      task({ id: 2, kind: 'weekly', durationMin: 60 }),
    ]
    expect(planDay(tasks, today, today).entries).toEqual([
      { task: tasks[0], minutes: 30, isRoutine: true },
    ])
    expect(planDay(tasks, new Date(2026, 11, 6), today).entries).toEqual([])
  })
})
