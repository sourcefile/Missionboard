import { type Task } from '../game/types.js'
import { WORKDAY_MINUTES } from './calendarConstants.js'
import { type CalendarEntry, type DayPlan } from './types.js'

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

/** The mission as it sits on `day`, or null when it isn't on that day. Weekly missions have no day. */
const entryOn = (task: Task, day: Date, today: Date): CalendarEntry | null => {
  if (task.kind === 'weekly') return null

  if (task.kind === 'window') {
    const minutes = windowMinutesOn(task, day)

    return minutes > 0 ? { task, minutes, isRoutine: false } : null
  }

  if (task.kind === 'daily') {
    if (day < startOfDay(today)) return null

    return { task, minutes: task.durationMin, isRoutine: true }
  }

  if (task.day !== dayKey(day)) return null

  return { task, minutes: task.durationMin, isRoutine: false }
}

/** Fixed-time missions first by start, then the rest in board order. */
const byStart = (a: CalendarEntry, b: CalendarEntry) =>
  (a.task.start ? new Date(a.task.start).getTime() : Infinity) -
    (b.task.start ? new Date(b.task.start).getTime() : Infinity) || a.task.id - b.task.id

/** Everything planned on `day` and the room left in an 8-hour working day. Done missions still count. */
const planDay = (tasks: Task[], day: Date, today = new Date()): DayPlan => {
  const start = startOfDay(day)
  const entries = tasks
    .map((t) => entryOn(t, start, today))
    .filter((e): e is CalendarEntry => e !== null)
    .sort(byStart)
  const usedMinutes = entries.reduce((sum, e) => sum + (e.minutes ?? 0), 0)

  return {
    day: dayKey(start),
    entries,
    usedMinutes,
    leftPct: Math.max(0, Math.round(((WORKDAY_MINUTES - usedMinutes) / WORKDAY_MINUTES) * 100)),
    overMinutes: Math.max(0, usedMinutes - WORKDAY_MINUTES),
    unestimatedCount: entries.filter((e) => e.minutes === null).length,
  }
}

export { addDays, dayKey, monthWeeks, planDay, startOfDay }
