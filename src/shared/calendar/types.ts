import { type Task } from '../game/types.js'

/** A mission on one calendar day, with the time it takes that day (null when it has no estimate). */
type CalendarEntry = {
  task: Task
  minutes: number | null
  /** A daily mission: it is on every day from today on. */
  isRoutine: boolean
}

/** What one day holds and how much room it has left. */
type DayPlan = {
  /** YYYY-MM-DD, local time. */
  day: string
  entries: CalendarEntry[]
  usedMinutes: number
  /** Percentage of the working day still free, 0 to 100. */
  leftPct: number
  /** Planned time beyond the working day, 0 when it fits. */
  overMinutes: number
  /** Entries without an estimate, so the day may be fuller than it looks. */
  unestimatedCount: number
}

export type { CalendarEntry, DayPlan }
