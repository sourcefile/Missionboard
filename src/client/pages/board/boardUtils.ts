import {
  isOperation,
  isRecurring,
  isTimed,
  levelOf,
  levelProgress,
  localDay,
  nextPeriodStart,
  sortKey,
  timingState,
  type BoardState,
  type Completion,
  type LevelProgress,
  type Skill,
  type Spend,
  type Task,
} from '../../../shared/game'
import {
  progressFrom,
  rankStatus,
  sortLadder,
  type Progress,
  type Rank,
  type RankStatus,
} from '../../../shared/ranks'
import { SKINS, type SkinName } from '../../constants'
import { FILTER_STORAGE_KEY, FILTERS, LOG_SIZE, WEEKDAY_NAMES } from './boardConstants'
import { type Filter, type LogEntry } from './types'

type BoardSummary = {
  xp: Map<number, number>
  /** Overall (operator / hero) level from total XP. */
  operator: LevelProgress
  /** Rank ladder, lowest first. */
  ladder: Rank[]
  progress: Progress
  rank: RankStatus
  currentRank: Rank | undefined
  openCount: number
  overdueCount: number
  doneThisWeek: number
}

const dayFormat = new Intl.DateTimeFormat(undefined, {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
})

const timeFormat = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' })

const weekdayFormat = new Intl.DateTimeFormat(undefined, { weekday: 'short' })

const fmtDay = (d: Date) => dayFormat.format(d)

const fmtDuration = (m: number) => {
  const h = Math.floor(m / 60)
  const r = m % 60

  return h ? `${h}h${r ? ` ${r}m` : ''}` : `${r}m`
}

/** "Resets at midnight" / "Resets Mon" for daily and weekly missions. */
const resetLabel = (t: Task, weekStart: number, now = new Date()): string => {
  if (!isRecurring(t.kind)) return ''
  if (t.kind === 'daily') return 'Resets at midnight'

  return `Resets ${weekdayFormat.format(nextPeriodStart('weekly', now, weekStart))}`
}

const windowLabel = (start: string, end: string, now: Date): string => {
  const s = new Date(start)
  const e = new Date(end)
  const sameDay = s.toDateString() === e.toDateString()
  const dayPart = s.toDateString() === now.toDateString() ? 'Today' : fmtDay(s)

  return `${dayPart} ${timeFormat.format(s)}–${sameDay ? timeFormat.format(e) : `${fmtDay(e)} ${timeFormat.format(e)}`}`
}

/** "est. 2h · Tue 8 Dec" for extra missions and operations with a plan day or estimate. */
const planLabel = (t: Task, now: Date): string => {
  const parts = t.durationMin ? [`est. ${fmtDuration(t.durationMin)}`] : []
  if (t.day) {
    const day = localDay(t.day)
    parts.push(day.toDateString() === now.toDateString() ? 'Today' : fmtDay(day))
  }

  return parts.join(' · ')
}

const whenLabel = (t: Task, now = new Date()): string => {
  if (isRecurring(t.kind)) {
    return [
      t.kind === 'daily' ? 'Every day' : 'Every week',
      t.kind === 'weekly' && t.weekday != null ? WEEKDAY_NAMES[t.weekday] : '',
      t.durationMin ? fmtDuration(t.durationMin) : '',
    ]
      .filter(Boolean)
      .join(' · ')
  }
  if (t.kind === 'window' && t.start && t.end) return windowLabel(t.start, t.end, now)

  if (t.kind === 'duration') {
    const parts = [fmtDuration(t.durationMin ?? 0)]
    // Today's plan date isn't repeated here: it shows as a "Today" status tag instead.
    if (t.day && localDay(t.day).toDateString() !== now.toDateString())
      parts.push(fmtDay(localDay(t.day)))

    return parts.join(' · ')
  }

  const plan = planLabel(t, now)
  if (t.kind === 'operation') {
    const done = t.subtasks.filter((s) => s.done).length

    return [`${done}/${t.subtasks.length} subtasks`, plan].filter(Boolean).join(' · ')
  }

  return plan || 'No deadline'
}

const pad = (n: number) => String(n).padStart(2, '0')

/** A date as the value of an `<input type="datetime-local">`. */
const toLocalInput = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`

/** A level or count typed into a number input: a whole number, 0 or more. */
const toLevel = (v: string) => Math.max(0, Math.round(Number(v) || 0))

const capitalize = (text: string) => `${text[0]!.toUpperCase()}${text.slice(1)}`

const rankName = (r: Pick<Rank, 'nameCyberpunk' | 'nameFantasy'>, skin: SkinName) =>
  skin === 'fantasy' ? r.nameFantasy : r.nameCyberpunk

const toXpMap = (skillXp: Record<number, number>) =>
  new Map(Object.entries(skillXp).map(([k, v]) => [Number(k), v]))

const skillNameOf = (skills: Skill[], id: number) =>
  skills.find((s) => s.id === id)?.name ?? 'Removed skill'

const readFilter = (): Filter => {
  try {
    const f = localStorage.getItem(FILTER_STORAGE_KEY)
    const known = FILTERS.find(({ filter }) => filter === f)
    if (known) return known.filter
  } catch {
    // Storage blocked: start on the default tab.
  }

  return 'open'
}

const saveFilter = (filter: Filter) => {
  try {
    localStorage.setItem(FILTER_STORAGE_KEY, filter)
  } catch {
    // Storage blocked: the tab just isn't remembered.
  }
}

const summarize = (state: BoardState): BoardSummary => {
  const xp = toXpMap(state.skillXp)
  const totalXp = [...xp.values()].reduce((a, b) => a + b, 0)
  const ladder = sortLadder(state.ranks)
  const progress = progressFrom(
    xp,
    state.skills.map((s) => s.id),
  )
  const rank = rankStatus(ladder, progress)
  const open = state.tasks.filter((t) => !t.done)
  const weekAgo = Date.now() - 7 * 864e5

  return {
    xp,
    operator: levelProgress(totalXp),
    ladder,
    progress,
    rank,
    currentRank: ladder[rank.current],
    openCount: open.length,
    overdueCount: open.filter((t) => timingState(t) === 'overdue').length,
    doneThisWeek: state.completions.filter((c) => new Date(c.at).getTime() > weekAgo).length,
  }
}

const matchesTab = (task: Task, filter: Filter) => {
  if (filter === 'done') return task.done
  if (task.done) return false

  return (
    filter === 'open' ||
    (filter === 'routine' && isRecurring(task.kind)) ||
    (filter === 'timed' && isTimed(task.kind)) ||
    (filter === 'operation' && isOperation(task.kind)) ||
    (filter === 'extra' && task.kind === 'extra')
  )
}

const matchesSearch = (task: Task, needle: string) =>
  task.title.toLowerCase().includes(needle) ||
  task.subtasks.some((s) => s.title.toLowerCase().includes(needle))

/** Done missions newest first; others by scheduled time, then by age. */
const sortTasks = (tasks: Task[], filter: Filter) =>
  filter === 'done'
    ? tasks.sort((a, b) => (b.doneAt ?? '').localeCompare(a.doneAt ?? ''))
    : tasks.sort((a, b) => sortKey(a) - sortKey(b) || a.id - b.id)

/** Earned and spent credits, newest first. */
const buildLog = (completions: Completion[], spends: Spend[]): LogEntry[] =>
  [
    ...completions.map((c) => ({ key: `c${c.id}`, at: c.at, text: c.title, amt: c.credits })),
    ...spends.map((s) => ({ key: `s${s.id}`, at: s.at, text: s.rewardName, amt: -s.cost })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, LOG_SIZE)

/** The toast after a payout: a rank-up beats a level-up beats the plain message. */
const celebrationText = (
  before: BoardState,
  next: BoardState,
  skinName: SkinName,
  message: (next: BoardState) => string,
): string => {
  const skin = SKINS[skinName]
  const beforeXp = toXpMap(before.skillXp)
  const rankBefore = rankStatus(
    sortLadder(before.ranks),
    progressFrom(
      beforeXp,
      before.skills.map((s) => s.id),
    ),
  ).current
  const nextLadder = sortLadder(next.ranks)
  const rankAfter = rankStatus(
    nextLadder,
    progressFrom(
      next.skillXp,
      next.skills.map((s) => s.id),
    ),
  ).current
  const promoted = rankAfter > rankBefore && nextLadder[rankAfter]
  if (promoted) return `${skin.rankUp} ${rankName(promoted, skinName)}`

  const ups = [...toXpMap(next.skillXp)]
    .filter(([id, amount]) => levelOf(amount) > levelOf(beforeXp.get(id) ?? 0))
    .map(([id, amount]) => `${skillNameOf(before.skills, id)} → ${skin.lv} ${levelOf(amount)}`)
  if (ups.length) return `${skin.levelUp} ${ups.join(', ')}`

  return message(next)
}

export {
  buildLog,
  capitalize,
  celebrationText,
  fmtDay,
  fmtDuration,
  matchesSearch,
  matchesTab,
  rankName,
  readFilter,
  resetLabel,
  saveFilter,
  skillNameOf,
  sortTasks,
  summarize,
  toLevel,
  toLocalInput,
  toXpMap,
  whenLabel,
  type BoardSummary,
}
