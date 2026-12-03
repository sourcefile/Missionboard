import { type Result } from '../game/types.js'
import { MAX_RANKS } from './ranksConstants.js'
import { type RankInput, type SkillRequirement } from './types.js'

const isInt = (n: unknown, min: number, max: number): n is number =>
  typeof n === 'number' && Number.isInteger(n) && n >= min && n <= max

const validateRankSkills = (
  raw: unknown,
  n: number,
  knownSkills: Set<number> | undefined,
): Result<SkillRequirement[]> => {
  const skillsRaw = Array.isArray(raw) ? (raw as Record<string, unknown>[]) : []
  const seen = new Set<number>()
  const skills: SkillRequirement[] = []
  for (const s of skillsRaw) {
    if (!s || !isInt(s.skillId, 1, Number.MAX_SAFE_INTEGER) || !isInt(s.minLevel, 1, 100)) {
      return {
        ok: false,
        error: `Rank ${n}: each skill requirement needs a skill and a level from 1 to 100.`,
      }
    }
    if (seen.has(s.skillId))
      return { ok: false, error: `Rank ${n}: each skill can only be listed once.` }

    if (knownSkills && !knownSkills.has(s.skillId))
      return { ok: false, error: `Rank ${n} uses a skill that no longer exists.` }

    seen.add(s.skillId)
    skills.push({ skillId: s.skillId, minLevel: s.minLevel })
  }

  return { ok: true, value: skills }
}

const validateRank = (
  r: Record<string, unknown>,
  n: number,
  knownSkills: Set<number> | undefined,
): Result<RankInput> => {
  if (!r || typeof r !== 'object') return { ok: false, error: `Rank ${n} is malformed.` }

  const nameCyberpunk = typeof r.nameCyberpunk === 'string' ? r.nameCyberpunk.trim() : ''
  const nameFantasy = typeof r.nameFantasy === 'string' ? r.nameFantasy.trim() : ''
  if (!nameCyberpunk || !nameFantasy)
    return { ok: false, error: `Rank ${n} needs both a cyberpunk and a fantasy name.` }

  if (nameCyberpunk.length > 40 || nameFantasy.length > 40)
    return { ok: false, error: `Keep rank ${n}'s names under 40 characters.` }

  if (!isInt(r.minOverallLevel, 0, 100))
    return { ok: false, error: `Rank ${n}: overall level must be a whole number from 0 to 100.` }

  if (!isInt(r.anySkillCount, 0, 50))
    return { ok: false, error: `Rank ${n}: number of skills must be from 0 to 50.` }

  if (!isInt(r.anySkillLevel, 0, 100))
    return { ok: false, error: `Rank ${n}: skill level must be from 0 to 100.` }

  const skills = validateRankSkills(r.skills, n, knownSkills)
  if (!skills.ok) return skills
  const id = isInt(r.id, 1, Number.MAX_SAFE_INTEGER) ? r.id : undefined

  return {
    ok: true,
    value: {
      ...(id !== undefined ? { id } : {}),
      nameCyberpunk,
      nameFantasy,
      minOverallLevel: r.minOverallLevel,
      anySkillCount: r.anySkillCount,
      anySkillLevel: r.anySkillLevel,
      skills: skills.value,
    },
  }
}

/** Validates a whole ladder, lowest rank first. */
const validateRanks = (raw: unknown, knownSkills?: Set<number>): Result<RankInput[]> => {
  if (!Array.isArray(raw) || raw.length === 0) return { ok: false, error: 'Add at least one rank.' }
  if (raw.length > MAX_RANKS) return { ok: false, error: `Use at most ${MAX_RANKS} ranks.` }

  const out: RankInput[] = []
  for (const [i, r] of (raw as Record<string, unknown>[]).entries()) {
    const n = i + 1
    const rank = validateRank(r, n, knownSkills)
    if (!rank.ok) return rank
    const { id } = rank.value
    if (id !== undefined && out.some((x) => x.id === id))
      return { ok: false, error: `Rank ${n} is listed twice.` }

    out.push(rank.value)
  }

  return { ok: true, value: out }
}

export { validateRanks }
