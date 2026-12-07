import { isTimed, type Task, type TimingState } from '../../../shared/game'
import { type Filter, type KindOption, type MissionGroup } from './types'

const FILTER_STORAGE_KEY = 'mb-filter'

/** Re-read the board this often: keeps "live / overdue" labels fresh and picks up daily/weekly refreshes. */
const REFRESH_MS = 60_000

const TOAST_MS = 2800

const LOG_SIZE = 30

/** Tab labels; null = use the look's name for operations / raids. */
const FILTERS: { filter: Filter; label: string | null }[] = [
  { filter: 'open', label: 'Active' },
  { filter: 'routine', label: 'Daily & weekly' },
  { filter: 'timed', label: 'Timed' },
  { filter: 'operation', label: null },
  { filter: 'extra', label: 'Extra' },
  { filter: 'done', label: 'Completed' },
]

const GROUPS: MissionGroup[] = [
  { label: 'Daily', match: (t) => t.kind === 'daily' },
  { label: 'Weekly', match: (t) => t.kind === 'weekly' },
  { label: 'Timed', match: (t) => isTimed(t.kind) },
  { label: null, match: (t) => t.kind === 'operation' },
  { label: 'Extra', match: (t) => t.kind === 'extra' },
]

/** Tag label (null = the look's operation name) and class per mission kind. */
const TAGS: Record<Task['kind'], { label: string | null; className: string }> = {
  duration: { label: 'Timed', className: 'tag-timed' },
  window: { label: 'Timed', className: 'tag-timed' },
  extra: { label: 'Extra', className: 'tag-extra' },
  daily: { label: 'Daily', className: 'tag-daily' },
  weekly: { label: 'Weekly', className: 'tag-weekly' },
  operation: { label: null, className: 'tag-operation' },
}

const TIMING_LABELS: Record<TimingState, string> = {
  overdue: 'Overdue',
  active: 'Live now',
  today: 'Today',
  upcoming: 'Scheduled',
  none: '',
}

const KINDS: KindOption[] = [
  { kind: 'duration', label: 'Timed · duration', hint: 'Takes a set amount of time' },
  { kind: 'window', label: 'Timed · start/end', hint: 'Happens at a fixed time' },
  { kind: 'daily', label: 'Daily', hint: 'Comes back every day' },
  { kind: 'weekly', label: 'Weekly', hint: 'Comes back every week' },
  { kind: 'operation', label: null, hint: 'Subtasks, plus a bonus for all' },
  { kind: 'extra', label: 'Extra', hint: 'No hard deadline' },
]

/** Day names by `Date.getDay()` index, for a weekly mission's preferred day. */
const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** XP a newly picked skill starts with in the mission form. */
const DEFAULT_XP = '10'

export {
  DEFAULT_XP,
  FILTER_STORAGE_KEY,
  FILTERS,
  GROUPS,
  KINDS,
  LOG_SIZE,
  REFRESH_MS,
  TAGS,
  TIMING_LABELS,
  TOAST_MS,
  WEEKDAY_NAMES,
}
