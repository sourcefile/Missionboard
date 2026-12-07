import { type DayPlan } from '../../../shared/calendar'
import { type BoardState, type Task, type TaskKind } from '../../../shared/game'

/** The missions tabs. */
type Filter = 'open' | 'routine' | 'timed' | 'operation' | 'extra' | 'done'

type Toast = { text: string; tone: 'ok' | 'err' }

/** What the mission form is open for: a new mission, an existing one, or closed. */
type Editing = Task | 'new' | null

/** Which delete is waiting for "are you sure": `t<id>` for a mission, `s<id>` for a skill. */
type Confirming = string | null

/** Runs an API call, refreshes the board and shows `ok` as a toast. Resolves to whether it worked. */
type RunAction = (fn: () => Promise<unknown>, ok?: string) => Promise<boolean>

/** Runs an API call that pays something out, then celebrates it (rank-up, level-up or `message`). */
type PayoutAction = (
  call: () => Promise<BoardState>,
  message: (next: BoardState) => string,
) => Promise<void>

type LogEntry = { key: string; at: string; text: string; amt: number }

/** A heading in the Active and Daily & weekly tabs. A null label uses the look's operations name. */
type MissionGroup = { label: string | null; match: (task: Task) => boolean }

/** A mission type in the form: its label (null = the look's operation name) and a one-line hint. */
type KindOption = { kind: TaskKind; label: string | null; hint: string }

/** A subtask row in the mission form, with inputs kept as strings while typing. */
type SubtaskRow = {
  id?: number
  title: string
  credits: string
  /** Picked skills, up to MAX_SKILLS_PER_TASK, each with its XP. */
  xp: { skillId: number; amount: string }[]
}

/** Which part of the board a phone shows; wider screens show both. */
type View = 'board' | 'calendar'

/** One day in the month grid. */
type CalendarCell = {
  date: Date
  plan: DayPlan
  isToday: boolean
  isInMonth: boolean
  isSelected: boolean
}

/** A "Skill XP" row in the mission form; an empty skillId means "No skill". */
type XpRow = { skillId: string; amount: string }

export type {
  CalendarCell,
  Confirming,
  Editing,
  Filter,
  KindOption,
  LogEntry,
  MissionGroup,
  PayoutAction,
  RunAction,
  SubtaskRow,
  Toast,
  View,
  XpRow,
}
