import { type Task } from '../game/types.js'
import { WORKDAY_MINUTES } from './calendarConstants.js'
import { type CalendarEntry, type DayPlan, type DayStatus } from './types.js'

const pad = (n: number) => String(n).padStart(2, '0')

/** A date as YYYY-MM-DD in local time, the format of a mission's plan date. */
const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())

const addDays = (d: Date, days: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + days)

/** The weeks shown for a month: from the week that holds the 1st to the week that holds the last day. */
const monthWeeks = (year: number, month: number, weekStart = 1): Date[][] => {
  const first = new Date(year, month, 1)
  const last = new Date(year, month + 1, 0)
  let cursor = addDays(first, -((first.getDay() - weekStart + 7) % 7))
  const weeks: Date[][] = []
  while (cursor <= last) {
    weeks.push(Array.from({ length: 7 }, (_, i) => addDays(cursor, i)))
    cursor = addDays(cursor, 7)
  }

  return weeks
}

/** Minutes a fixed-time mission spends inside `day`; a mission across midnight counts on each day. */
const windowMinutesOn = (task: Task, day: Date): number => {
  if (!task.start || !task.end) return 0
  const from = Math.max(new Date(task.start).getTime(), day.getTime())
  const to = Math.min(new Date(task.end).getTime(), addDays(day, 1).getTime())

  return Math.max(0, Math.round((to - from) / 60000))
}

/**
 * The mission as it sits on `day`, or null when it isn't on that day. Daily and weekly missions sit
 * on every day from today on; a weekly one counts a seventh of its time per day.
 */
const entryOn = (task: Task, day: Date, today: Date): CalendarEntry | null => {
  if (task.kind === 'daily' || task.kind === 'weekly') {
    if (day < startOfDay(today)) return null
    const perDay =
      task.kind === 'weekly' && task.durationMin ? task.durationMin / 7 : task.durationMin

    return { task, minutes: perDay === null ? null : Math.round(perDay), isRoutine: true }
  }

  if (task.kind === 'window') {
    const minutes = windowMinutesOn(task, day)

    return minutes > 0 ? { task, minutes, isRoutine: false } : null
  }

  if (task.day !== dayKey(day)) return null

  return { task, minutes: task.durationMin, isRoutine: false }
}

/** Fixed-time missions first by start, then the rest in board order. */
const byStart = (a: CalendarEntry, b: CalendarEntry) =>
  (a.task.start ? new Date(a.task.start).getTime() : Infinity) -
    (b.task.start ? new Date(b.task.start).getTime() : Infinity) || a.task.id - b.task.id

const sumMinutes = (entries: CalendarEntry[]) =>
  entries.reduce((sum, e) => sum + (e.minutes ?? 0), 0)

const statusOf = (planned: number, total: number): DayStatus => {
  if (planned > WORKDAY_MINUTES) return 'full'
  if (total > WORKDAY_MINUTES) return 'overflow'

  return total > 0 ? 'ok' : 'free'
}

/**
 * Everything on `day` and the room left in an 8-hour working day, every day of the week.
 * Done missions still count: the time was spent.
 */
const planDay = (tasks: Task[], day: Date, today = new Date()): DayPlan => {
  const start = startOfDay(day)
  const entries = tasks
    .map((t) => entryOn(t, start, today))
    .filter((e): e is CalendarEntry => e !== null)
    .sort(byStart)
  const planned = entries.filter((e) => !e.isRoutine)
  const routines = entries.filter((e) => e.isRoutine)
  const plannedMinutes = sumMinutes(planned)
  const routineMinutes = sumMinutes(routines)
  const total = plannedMinutes + routineMinutes

  return {
    day: dayKey(start),
    planned,
    routines,
    plannedMinutes,
    routineMinutes,
    leftPct: Math.max(0, Math.round(((WORKDAY_MINUTES - total) / WORKDAY_MINUTES) * 100)),
    overMinutes: Math.max(0, total - WORKDAY_MINUTES),
    status: statusOf(plannedMinutes, total),
    unestimatedCount: entries.filter((e) => e.minutes === null).length,
  }
}

export { addDays, dayKey, monthWeeks, planDay, startOfDay }
