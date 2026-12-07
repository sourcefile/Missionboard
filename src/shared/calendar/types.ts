import { type Task } from '../game/types.js'

/** A mission on one calendar day, with the time it takes that day (null when it has no estimate). */
type CalendarEntry = {
  task: Task
  minutes: number | null
  /** A daily or weekly mission: it is on every day from today on. */
  isRoutine: boolean
}

/**
 * How full a day is. `full`: planned missions alone go past the working day.
 * `overflow`: they fit, but not together with the daily and weekly missions.
 */
type DayStatus = 'free' | 'ok' | 'overflow' | 'full'

/** What one day holds and how much room it has left. */
type DayPlan = {
  /** YYYY-MM-DD, local time. */
  day: string
  /** Missions planned on this day (timed, or extra and operations with a plan day). */
  planned: CalendarEntry[]
  /** Daily and weekly missions that may take time on this day. */
  routines: CalendarEntry[]
  plannedMinutes: number
  routineMinutes: number
  /** Percentage of the working day still free after both, 0 to 100. */
  leftPct: number
  /** Planned plus routine time beyond the working day, 0 when it fits. */
  overMinutes: number
  status: DayStatus
  /** Entries without an estimate, so the day may be fuller than it looks. */
  unestimatedCount: number
}

export type { CalendarEntry, DayPlan, DayStatus }
