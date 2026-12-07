import {
  type Completion,
  type LevelProgress,
  type RecurringKind,
  type Spend,
  type Task,
  type TaskKind,
  type TimingState,
} from './types.js'

const isRecurring = (kind: TaskKind): kind is RecurringKind => kind === 'daily' || kind === 'weekly'

const isTimed = (kind: TaskKind) => kind === 'duration' || kind === 'window'

/** Operations (cyberpunk) / raids (fantasy): a mission made of subtasks, each with its own payout, plus a bonus when all are done. */
const isOperation = (kind: TaskKind) => kind === 'operation'

/** Total XP needed to reach a level: L1 at 100, L2 at 300, L3 at 600, L4 at 1000 ... */
const xpForLevel = (level: number): number => 50 * level * (level + 1)

const levelOf = (xp: number): number => {
  let level = 0
  while (xp >= xpForLevel(level + 1)) level++

  return level
}

const levelProgress = (xp: number): LevelProgress => {
  const level = levelOf(xp)
  const floor = xpForLevel(level)
  const next = xpForLevel(level + 1)

  return { level, xp, floor, next, pct: Math.round(((xp - floor) / (next - floor)) * 100) }
}

/** Suggested credits: 1 credit per 2 minutes of planned work, minimum 5; missions without a time default to 10. */
const suggestCredits = (kind: TaskKind, minutes: number): number => {
  if (kind === 'extra' || kind === 'operation' || (isRecurring(kind) && !(minutes > 0))) return 10

  return Math.max(5, Math.round(minutes / 2))
}

/** Suggested operation bonus: a quarter of what the subtasks pay together, at least 10. */
const suggestBonus = (subtaskCredits: number[]): number => {
  const sum = subtaskCredits.reduce((a, b) => a + (Number.isFinite(b) && b > 0 ? b : 0), 0)

  return Math.max(10, Math.round(sum / 4))
}

const operationProgress = (task: Pick<Task, 'subtasks'>): { done: number; total: number } => ({
  done: task.subtasks.filter((s) => s.done).length,
  total: task.subtasks.length,
})

/** Every skill a mission can give XP to, including its subtasks'. */
const taskSkillIds = (task: Pick<Task, 'xp' | 'subtasks'>): number[] => [
  ...new Set([...task.xp, ...task.subtasks.flatMap((s) => s.xp)].map((g) => g.skillId)),
]

const minutesBetween = (start: string, end: string): number =>
  Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60000)

const balanceOf = (
  completions: Pick<Completion, 'credits'>[],
  spends: Pick<Spend, 'cost'>[],
): number => {
  const earned = completions.reduce((sum, c) => sum + c.credits, 0)
  const spent = spends.reduce((sum, s) => sum + s.cost, 0)

  return earned - spent
}

const skillXp = (completions: Pick<Completion, 'xp'>[]): Map<number, number> => {
  const totals = new Map<number, number>()
  for (const c of completions)
    for (const g of c.xp) totals.set(g.skillId, (totals.get(g.skillId) ?? 0) + g.amount)

  return totals
}

/** Parses a YYYY-MM-DD plan date as local midnight. */
const localDay = (day: string): Date => {
  const [y, m, d] = day.split('-').map(Number)

  return new Date(y!, m! - 1, d!)
}

// Recurring periods use the local time of whoever runs the code; the server sets TZ.

/** Start of the day or week that contains `at`. */
const periodStart = (kind: RecurringKind, at: Date, weekStart = 1): Date => {
  const d = new Date(at.getFullYear(), at.getMonth(), at.getDate())
  if (kind === 'weekly') d.setDate(d.getDate() - ((d.getDay() - weekStart + 7) % 7))

  return d
}

/** Start of the next day or week after `at`'s period: when the mission refreshes. */
const nextPeriodStart = (kind: RecurringKind, at: Date, weekStart = 1): Date => {
  const d = periodStart(kind, at, weekStart)
  d.setDate(d.getDate() + (kind === 'weekly' ? 7 : 1))

  return d
}

const previousPeriodStart = (kind: RecurringKind, start: Date): Date => {
  const d = new Date(start)
  d.setDate(d.getDate() - (kind === 'weekly' ? 7 : 1))

  return d
}

/** Is there a completion inside the current day/week? */
const doneThisPeriod = (
  kind: RecurringKind,
  completedAt: (string | Date)[],
  now = new Date(),
  weekStart = 1,
): boolean => {
  const start = periodStart(kind, now, weekStart).getTime()

  return completedAt.some((a) => new Date(a).getTime() >= start)
}

/**
 * Consecutive periods completed, counting back from the current one.
 * The current period counts only once done, so an unfinished today doesn't break yesterday's streak.
 */
const streakOf = (
  kind: RecurringKind,
  completedAt: (string | Date)[],
  now = new Date(),
  weekStart = 1,
): number => {
  const starts = new Set(
    completedAt.map((a) => periodStart(kind, new Date(a), weekStart).getTime()),
  )
  let cursor = periodStart(kind, now, weekStart)
  if (!starts.has(cursor.getTime())) cursor = previousPeriodStart(kind, cursor)
  let streak = 0
  while (starts.has(cursor.getTime())) {
    streak++
    cursor = previousPeriodStart(kind, cursor)
  }

  return streak
}

/** Where a mission stands in time right now. */
const timingState = (
  task: Pick<Task, 'kind' | 'day' | 'start' | 'end' | 'done'>,
  now = new Date(),
): TimingState => {
  if (task.done) return 'none'

  if (task.kind === 'window' && task.start && task.end) {
    const s = new Date(task.start)
    const e = new Date(task.end)
    if (now > e) return 'overdue'
    if (now >= s) return 'active'

    return s.toDateString() === now.toDateString() ? 'today' : 'upcoming'
  }

  if (task.kind === 'duration' && task.day) {
    const day = localDay(task.day)
    const next = new Date(day)
    next.setDate(next.getDate() + 1)
    if (now >= next) return 'overdue'

    return day.toDateString() === now.toDateString() ? 'today' : 'upcoming'
  }

  return 'none'
}

/** Sort key: scheduled missions first by time, unscheduled ones after. */
const sortKey = (task: Pick<Task, 'kind' | 'day' | 'start'>): number => {
  if (task.kind === 'window' && task.start) return new Date(task.start).getTime()
  if (task.kind === 'duration' && task.day) return localDay(task.day).getTime()

  return Number.POSITIVE_INFINITY
}

export {
  balanceOf,
  doneThisPeriod,
  isOperation,
  isRecurring,
  isTimed,
  levelOf,
  levelProgress,
  localDay,
  minutesBetween,
  nextPeriodStart,
  operationProgress,
  periodStart,
  skillXp,
  sortKey,
  streakOf,
  suggestBonus,
  suggestCredits,
  taskSkillIds,
  timingState,
  xpForLevel,
}
