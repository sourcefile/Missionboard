import { MAX_SKILLS_PER_TASK, MAX_SUBTASKS } from './gameConstants.js'
import { isRecurring } from './gameUtils.js'
import { type Result, type SubtaskInput, type TaskInput, type XpGrant } from './types.js'

const TASK_KINDS = ['duration', 'window', 'extra', 'daily', 'weekly', 'operation'] as const

const isInt = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n)

const isTaskKind = (kind: unknown): kind is TaskInput['kind'] => TASK_KINDS.some((k) => k === kind)

const validateXp = (
  raw: unknown,
  knownSkills: Set<number> | undefined,
  noun: string,
): Result<XpGrant[]> => {
  const xpRaw = Array.isArray(raw) ? raw : []
  const seen = new Set<number>()
  const out: XpGrant[] = []
  for (const g of xpRaw as Record<string, unknown>[]) {
    if (!g || !isInt(g.skillId) || !isInt(g.amount))
      return { ok: false, error: 'Each XP reward needs a skill and a whole number.' }

    if (g.amount < 1 || g.amount > 10000)
      return { ok: false, error: 'XP must be between 1 and 10000.' }
    if (seen.has(g.skillId))
      return { ok: false, error: `Each skill can only appear once per ${noun}.` }
    if (knownSkills && !knownSkills.has(g.skillId))
      return { ok: false, error: "That skill doesn't exist any more." }

    seen.add(g.skillId)
    out.push({ skillId: g.skillId, amount: g.amount })
  }
  if (out.length > MAX_SKILLS_PER_TASK)
    return { ok: false, error: `A ${noun} can train at most ${MAX_SKILLS_PER_TASK} skills.` }

  return { ok: true, value: out }
}

const validateSubtask = (
  raw: unknown,
  i: number,
  knownSkills: Set<number> | undefined,
): Result<SubtaskInput> => {
  if (typeof raw !== 'object' || raw === null)
    return { ok: false, error: `Subtask ${i + 1} is missing.` }

  const sr = raw as Record<string, unknown>
  const title = typeof sr.title === 'string' ? sr.title.trim() : ''
  if (!title) return { ok: false, error: `Give subtask ${i + 1} a name.` }
  if (title.length > 140)
    return { ok: false, error: `Keep the name of subtask ${i + 1} under 140 characters.` }

  if (!isInt(sr.credits) || sr.credits < 0 || sr.credits > 10000)
    return { ok: false, error: `Subtask ${i + 1}: credits must be a whole number from 0 to 10000.` }

  const xp = validateXp(sr.xp, knownSkills, 'subtask')
  if (!xp.ok) return { ok: false, error: `Subtask ${i + 1}: ${xp.error}` }
  const sub: SubtaskInput = { title, credits: sr.credits, xp: xp.value }
  if (sr.id != null) {
    if (!isInt(sr.id) || sr.id < 1)
      return { ok: false, error: `Subtask ${i + 1} has an invalid id.` }
    sub.id = sr.id
  }

  return { ok: true, value: sub }
}

const validateSubtasks = (
  raw: unknown,
  knownSkills: Set<number> | undefined,
): Result<SubtaskInput[]> => {
  const subsRaw = Array.isArray(raw) ? (raw as unknown[]) : []
  if (subsRaw.length < 1) return { ok: false, error: 'Add at least one subtask.' }
  if (subsRaw.length > MAX_SUBTASKS)
    return { ok: false, error: `An operation can have at most ${MAX_SUBTASKS} subtasks.` }

  const ids = new Set<number>()
  const out: SubtaskInput[] = []
  for (const [i, sr] of subsRaw.entries()) {
    const sub = validateSubtask(sr, i, knownSkills)
    if (!sub.ok) return sub
    if (sub.value.id !== undefined) {
      if (ids.has(sub.value.id)) return { ok: false, error: `Subtask ${i + 1} has an invalid id.` }
      ids.add(sub.value.id)
    }
    out.push(sub.value)
  }

  return { ok: true, value: out }
}

const isEmpty = (v: unknown) => v == null || v === ''

/** Copies an optional YYYY-MM-DD plan date onto `out`. */
const readDay = (r: Record<string, unknown>, out: Required<TaskInput>): string | null => {
  if (isEmpty(r.day)) return null
  if (typeof r.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(r.day))
    return 'Use a date like 2026-11-26.'

  out.day = r.day

  return null
}

/** Checks the scheduling fields of a mission and copies the ones that belong to its kind onto `out`. */
const validateSchedule = (r: Record<string, unknown>, out: Required<TaskInput>): string | null => {
  if (out.kind === 'duration') {
    if (!isInt(r.durationMin) || r.durationMin < 1 || r.durationMin > 24 * 60 * 7)
      return 'Set a duration of at least 1 minute.'

    out.durationMin = r.durationMin

    return readDay(r, out)
  }

  // Extra missions and operations may get a plan day and an estimate, so they show on the calendar.
  if (out.kind === 'extra' || out.kind === 'operation') {
    if (!isEmpty(r.durationMin)) {
      if (!isInt(r.durationMin) || r.durationMin < 1 || r.durationMin > 24 * 60)
        return 'Set an estimate between 1 minute and 24 hours, or leave it empty.'

      out.durationMin = r.durationMin
    }

    return readDay(r, out)
  }

  if (out.kind === 'window') {
    const s = typeof r.start === 'string' ? new Date(r.start) : null
    const e = typeof r.end === 'string' ? new Date(r.end) : null
    if (!s || !e || isNaN(s.getTime()) || isNaN(e.getTime()))
      return 'Pick both a start and an end time.'
    if (e <= s) return 'The end time needs to be after the start time.'
    out.start = s.toISOString()
    out.end = e.toISOString()

    return null
  }

  if (out.kind === 'weekly' && !isEmpty(r.weekday)) {
    if (!isInt(r.weekday) || r.weekday < 0 || r.weekday > 6) return 'Pick a day of the week.'
    out.weekday = r.weekday
  }

  if (isRecurring(out.kind) && !isEmpty(r.durationMin)) {
    if (!isInt(r.durationMin) || r.durationMin < 1 || r.durationMin > 24 * 60)
      return 'Set a duration between 1 minute and 24 hours, or leave it empty.'

    out.durationMin = r.durationMin
  }

  return null
}

/** Checks and normalises a mission coming from the dashboard. */
const validateTask = (raw: unknown, knownSkills?: Set<number>): Result<Required<TaskInput>> => {
  if (typeof raw !== 'object' || raw === null)
    return { ok: false, error: 'Send the mission as an object.' }

  const r = raw as Record<string, unknown>
  const title = typeof r.title === 'string' ? r.title.trim() : ''
  if (!title) return { ok: false, error: 'Give the mission a name.' }
  if (title.length > 140) return { ok: false, error: 'Keep the name under 140 characters.' }
  if (!isTaskKind(r.kind)) return { ok: false, error: 'Pick a mission type.' }
  if (!isInt(r.credits) || r.credits < 0 || r.credits > 10000)
    return { ok: false, error: 'Credits must be a whole number from 0 to 10000.' }

  const out: Required<TaskInput> = {
    title,
    kind: r.kind,
    credits: r.credits,
    durationMin: null,
    day: null,
    weekday: null,
    start: null,
    end: null,
    xp: [],
    subtasks: [],
  }
  const scheduleError = validateSchedule(r, out)
  if (scheduleError) return { ok: false, error: scheduleError }
  const xp = validateXp(r.xp, knownSkills, 'mission')
  if (!xp.ok) return xp
  out.xp = xp.value
  if (out.kind !== 'operation') return { ok: true, value: out }
  const subtasks = validateSubtasks(r.subtasks, knownSkills)
  if (!subtasks.ok) return subtasks
  out.subtasks = subtasks.value

  return { ok: true, value: out }
}

export { validateTask }
