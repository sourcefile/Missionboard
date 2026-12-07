import { type Rank } from '../ranks/types.js'

type TaskKind = 'duration' | 'window' | 'extra' | 'daily' | 'weekly' | 'operation'

type RecurringKind = 'daily' | 'weekly'

type XpGrant = {
  skillId: number
  amount: number
}

type SubtaskInput = {
  /** Set when editing an existing subtask, so its progress is kept. */
  id?: number
  title: string
  credits: number
  xp: XpGrant[]
}

type Subtask = Omit<SubtaskInput, 'id'> & {
  id: number
  done: boolean
  doneAt: string | null
}

type TaskInput = {
  title: string
  kind: TaskKind
  credits: number
  /** Required for duration missions, optional for daily/weekly. */
  durationMin?: number | null
  /** YYYY-MM-DD, optional plan date for duration missions, extra missions and operations. */
  day?: string | null
  /** Weekly missions: preferred day of the week, 0 = Sunday ... 6 = Saturday. */
  weekday?: number | null
  /** ISO date-time, window missions. */
  start?: string | null
  /** ISO date-time, window missions. */
  end?: string | null
  xp: XpGrant[]
  /** Operations only: the steps. For operations, `credits` and `xp` are the bonus paid once every step is done. */
  subtasks?: SubtaskInput[]
}

type Task = Omit<Required<TaskInput>, 'subtasks'> & {
  /** Empty for every kind except operations. */
  subtasks: Subtask[]
  id: number
  /** One-off missions: completed at all. Daily/weekly: completed in the current day/week. */
  done: boolean
  doneAt: string | null
  /** Daily/weekly: consecutive days/weeks completed (0 for one-off missions). */
  streak: number
  createdAt: string
}

/** One payout. Kept when a mission is deleted, so earned credits and XP stay earned. */
type Completion = {
  id: number
  taskId: number | null
  /** Set when this payout is for one step of an operation. */
  subtaskId: number | null
  title: string
  credits: number
  xp: XpGrant[]
  at: string
}

type Skill = {
  id: number
  name: string
}

type Reward = {
  id: number
  name: string
  cost: number
  /** Lowest rank (id) allowed to buy this, or null for everyone. */
  minRankId: number | null
}

type RewardInput = Omit<Reward, 'id'>

type Spend = {
  id: number
  rewardName: string
  cost: number
  at: string
}

type BoardState = {
  tasks: Task[]
  skills: Skill[]
  /** Total XP per skill id. */
  skillXp: Record<number, number>
  rewards: Reward[]
  /** Most recent first, capped. */
  spends: Spend[]
  /** Most recent first, capped. */
  completions: Completion[]
  balance: number
  /** 0 = Sunday, 1 = Monday ... */
  weekStart: number
  /** Rank ladder, lowest first. */
  ranks: Rank[]
}

type TimingState = 'overdue' | 'active' | 'today' | 'upcoming' | 'none'

type LevelProgress = {
  level: number
  xp: number
  floor: number
  next: number
  pct: number
}

type Result<T> = { ok: true; value: T } | { ok: false; error: string }

export type {
  BoardState,
  Completion,
  LevelProgress,
  RecurringKind,
  Result,
  Reward,
  RewardInput,
  Skill,
  Spend,
  Subtask,
  SubtaskInput,
  Task,
  TaskInput,
  TaskKind,
  TimingState,
  XpGrant,
}
