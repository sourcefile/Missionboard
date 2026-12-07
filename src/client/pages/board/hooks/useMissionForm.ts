import { useMemo, useState, type FormEvent } from 'react'
import {
  MAX_SKILLS_PER_TASK,
  minutesBetween,
  suggestBonus,
  suggestCredits,
  type SubtaskInput,
  type Task,
  type TaskInput,
  type TaskKind,
  type XpGrant,
} from '../../../../shared/game'
import { DEFAULT_XP } from '../boardConstants'
import { toLocalInput } from '../boardUtils'
import { type SubtaskRow, type XpRow } from '../types'

type UseMissionFormReturn = {
  title: string
  setTitle: (title: string) => void
  kind: TaskKind
  setKind: (kind: TaskKind) => void
  duration: string
  setDuration: (duration: string) => void
  day: string
  setDay: (day: string) => void
  start: string
  setStart: (start: string) => void
  end: string
  setEnd: (end: string) => void
  /** Weekly missions: preferred day of the week as a `getDay()` index, or '' for none. */
  weekday: string
  setWeekday: (weekday: string) => void
  /** Extra missions and operations: estimated hours, as typed. */
  estimate: string
  setEstimate: (estimate: string) => void
  /** The reward the user typed, or null to follow the suggestion. */
  credits: string | null
  setCredits: (credits: string | null) => void
  creditValue: string
  suggested: number
  minutes: number
  isOperation: boolean
  xp: XpRow[]
  setXpRow: (i: number, patch: Partial<XpRow>) => void
  subs: SubtaskRow[]
  setSub: (i: number, patch: Partial<SubtaskRow>) => void
  addSub: () => void
  removeSub: (i: number) => void
  toggleSubSkill: (i: number, skillId: number) => void
  setSubXp: (i: number, skillId: number, amount: string) => void
  error: string
  isBusy: boolean
  handleSubmit: (e: FormEvent) => Promise<void>
}

const blankSub = (): SubtaskRow => ({ title: '', credits: '10', xp: [] })

const initialXp = (task: Task | null): XpRow[] => {
  const rows = (task?.xp ?? []).map((g) => ({
    skillId: String(g.skillId),
    amount: String(g.amount),
  }))
  while (rows.length < MAX_SKILLS_PER_TASK) rows.push({ skillId: '', amount: DEFAULT_XP })

  return rows
}

const initialSubs = (task: Task | null): SubtaskRow[] => {
  if (!task?.subtasks.length) return [blankSub(), blankSub()]

  return task.subtasks.map((s) => ({
    id: s.id,
    title: s.title,
    credits: String(s.credits),
    xp: s.xp.map((g) => ({ skillId: g.skillId, amount: String(g.amount) })),
  }))
}

const canPlan = (kind: TaskKind) => kind === 'duration' || kind === 'extra' || kind === 'operation'

const hasEstimate = (kind: TaskKind) => kind === 'extra' || kind === 'operation'

const initialEstimate = (task: Task | null) =>
  task && hasEstimate(task.kind) && task.durationMin ? String(task.durationMin / 60) : ''

const durationOf = (kind: TaskKind, duration: string, estimate: string): number | null => {
  if (kind === 'duration') return Math.round(Number(duration))
  if ((kind === 'daily' || kind === 'weekly') && duration.trim() !== '')
    return Math.round(Number(duration))
  if (hasEstimate(kind) && estimate.trim() !== '') return Math.round(Number(estimate) * 60)

  return null
}

const nextFullHour = () => {
  const d = new Date()
  d.setMinutes(0, 0, 0)
  d.setHours(d.getHours() + 1)

  return d
}

const toSubtaskInput = (r: SubtaskRow): SubtaskInput => ({
  ...(r.id !== undefined ? { id: r.id } : {}),
  title: r.title.trim(),
  credits: Math.round(Number(r.credits) || 0),
  xp: r.xp
    .filter((g) => Number(g.amount) > 0)
    .map((g): XpGrant => ({ skillId: g.skillId, amount: Math.round(Number(g.amount)) })),
})

export const useMissionForm = (
  task: Task | null,
  onSave: (t: TaskInput) => Promise<void>,
): UseMissionFormReturn => {
  const nextHour = useMemo(nextFullHour, [])
  const [title, setTitle] = useState(task?.title ?? '')
  const [kind, setKind] = useState<TaskKind>(task?.kind ?? 'duration')
  const [duration, setDuration] = useState(
    task ? (task.durationMin == null ? '' : String(task.durationMin)) : '30',
  )
  const [day, setDay] = useState(task?.day ?? '')
  const [estimate, setEstimate] = useState(() => initialEstimate(task))
  const [weekday, setWeekday] = useState(task?.weekday == null ? '' : String(task.weekday))
  const [start, setStart] = useState(
    task?.start ? toLocalInput(new Date(task.start)) : toLocalInput(nextHour),
  )
  const [end, setEnd] = useState(
    task?.end
      ? toLocalInput(new Date(task.end))
      : toLocalInput(new Date(nextHour.getTime() + 3600e3)),
  )
  const [credits, setCredits] = useState<string | null>(task ? String(task.credits) : null)
  const [xp, setXp] = useState(() => initialXp(task))
  const [subs, setSubs] = useState<SubtaskRow[]>(() => initialSubs(task))
  const [error, setError] = useState('')
  const [isBusy, setIsBusy] = useState(false)
  const hasDuration = kind === 'duration' || kind === 'daily' || kind === 'weekly'
  const windowMinutes = kind === 'window' ? Math.max(0, minutesBetween(start, end) || 0) : 0
  const minutes = hasDuration ? Number(duration) || 0 : windowMinutes
  const isOperation = kind === 'operation'
  const suggested = isOperation
    ? suggestBonus(subs.map((r) => Number(r.credits)))
    : suggestCredits(kind, minutes)
  const creditValue = credits ?? String(suggested)

  const setSub = (i: number, patch: Partial<SubtaskRow>) =>
    setSubs(subs.map((x, j) => (j === i ? { ...x, ...patch } : x)))

  const addSub = () => setSubs([...subs, blankSub()])

  const removeSub = (i: number) => setSubs(subs.filter((_, j) => j !== i))

  const toggleSubSkill = (i: number, skillId: number) => {
    const cur = subs[i]!.xp
    if (cur.some((g) => g.skillId === skillId))
      setSub(i, { xp: cur.filter((g) => g.skillId !== skillId) })
    else if (cur.length < MAX_SKILLS_PER_TASK)
      setSub(i, { xp: [...cur, { skillId, amount: DEFAULT_XP }] })
  }

  const setSubXp = (i: number, skillId: number, amount: string) =>
    setSub(i, { xp: subs[i]!.xp.map((g) => (g.skillId === skillId ? { ...g, amount } : g)) })

  const setXpRow = (i: number, patch: Partial<XpRow>) =>
    setXp(xp.map((x, j) => (j === i ? { ...x, ...patch } : x)))

  const buildInput = (): TaskInput => ({
    title,
    kind,
    credits: Math.round(Number(creditValue)),
    durationMin: durationOf(kind, duration, estimate),
    day: canPlan(kind) && day ? day : null,
    weekday: kind === 'weekly' && weekday !== '' ? Number(weekday) : null,
    start: kind === 'window' ? new Date(start).toISOString() : null,
    end: kind === 'window' ? new Date(end).toISOString() : null,
    xp: xp
      .filter((r) => r.skillId && Number(r.amount) > 0)
      .map((r) => ({ skillId: Number(r.skillId), amount: Math.round(Number(r.amount)) })),
    subtasks: isOperation ? subs.filter((r) => r.title.trim() !== '').map(toSubtaskInput) : [],
  })

  const findError = (input: TaskInput): string => {
    if (isOperation && input.subtasks!.length === 0) return 'Add at least one subtask.'
    if (kind === 'window' && (isNaN(new Date(start).getTime()) || isNaN(new Date(end).getTime())))
      return 'Pick both a start and an end time.'

    const ids = input.xp.map((g) => g.skillId)
    if (new Set(ids).size !== ids.length) return 'Each skill can only appear once per mission.'

    return ''
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    const input = buildInput()
    const problem = findError(input)
    if (problem) return setError(problem)
    setIsBusy(true)
    try {
      await onSave(input)
    } finally {
      setIsBusy(false)
    }
  }

  return {
    title,
    setTitle,
    kind,
    setKind,
    duration,
    setDuration,
    day,
    setDay,
    start,
    setStart,
    end,
    setEnd,
    estimate,
    setEstimate,
    weekday,
    setWeekday,
    credits,
    setCredits,
    creditValue,
    suggested,
    minutes,
    isOperation,
    xp,
    setXpRow,
    subs,
    setSub,
    addSub,
    removeSub,
    toggleSubSkill,
    setSubXp,
    error,
    isBusy,
    handleSubmit,
  }
}
