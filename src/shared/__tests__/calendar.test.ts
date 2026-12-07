import { describe, expect, it } from 'vitest'
import { dayKey, monthWeeks, planDay } from '../calendar'
import { type Task } from '../game'

const task = (t: Partial<Task> & Pick<Task, 'id' | 'kind'>): Task => ({
  title: `Mission ${t.id}`,
  credits: 10,
  durationMin: null,
  day: null,
  weekday: null,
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
    expect(plan.planned.map((e) => e.task.id)).toEqual([1, 2, 3])
    expect(plan).toMatchObject({ plannedMinutes: 180, leftPct: 63, status: 'ok' })
    expect(plan.unestimatedCount).toBe(1)
  })

  it('counts weekends as 8-hour days too', () => {
    const sunday = new Date(2026, 11, 13)
    const plan = planDay(
      [task({ id: 1, kind: 'duration', durationMin: 240, day: '2026-12-13' })],
      sunday,
      today,
    )
    expect(plan).toMatchObject({ leftPct: 50, status: 'ok' })
    expect(planDay([], sunday, today).status).toBe('free')
  })

  it('marks a day full when planned missions alone go past 8 hours', () => {
    const plan = planDay(
      [task({ id: 1, kind: 'duration', durationMin: 600, day: '2026-12-08' })],
      tuesday,
      today,
    )
    expect(plan).toMatchObject({ leftPct: 0, overMinutes: 120, status: 'full' })
  })

  it('marks a possible overflow when only daily and weekly missions push it past 8 hours', () => {
    const tasks = [
      task({ id: 1, kind: 'duration', durationMin: 420, day: '2026-12-08' }),
      task({ id: 2, kind: 'daily', durationMin: 30 }),
      task({ id: 3, kind: 'weekly', durationMin: 30, weekday: 2 }),
    ]
    const plan = planDay(tasks, tuesday, today)
    expect(plan.routines.map((e) => [e.task.id, e.minutes])).toEqual([
      [2, 30],
      [3, 30],
    ])
    // Exactly 8 hours still fits.
    expect(plan).toMatchObject({ plannedMinutes: 420, routineMinutes: 60, status: 'ok' })
    const more = [...tasks, task({ id: 4, kind: 'daily', durationMin: 15 })]
    expect(planDay(more, tuesday, today)).toMatchObject({
      leftPct: 0,
      overMinutes: 15,
      status: 'overflow',
    })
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
      planDay([late, early], tuesday, today).planned.map((e) => [e.task.id, e.minutes]),
    ).toEqual([
      [2, 60],
      [1, 60],
    ])
    expect(planDay([late], new Date(2026, 11, 9), today).plannedMinutes).toBe(90)
  })

  it('puts daily missions on every day and weekly ones on their preferred day, from today', () => {
    const tasks = [
      task({ id: 1, kind: 'daily', durationMin: 30 }),
      task({ id: 2, kind: 'weekly', durationMin: 90, weekday: 1 }),
      task({ id: 3, kind: 'weekly', durationMin: 60 }),
    ]
    expect(planDay(tasks, today, today).routines).toEqual([
      { task: tasks[0], minutes: 30, isRoutine: true },
      { task: tasks[1], minutes: 90, isRoutine: true },
    ])
    expect(planDay(tasks, tuesday, today).routines.map((e) => e.task.id)).toEqual([1])
    expect(planDay(tasks, new Date(2026, 11, 14), today).routineMinutes).toBe(120)
    expect(planDay(tasks, new Date(2026, 10, 30), today).routines).toEqual([])
  })
})
