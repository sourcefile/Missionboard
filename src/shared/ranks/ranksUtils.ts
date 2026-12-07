// A rank is reached when ALL of its requirements are met; your rank is the highest one on the
// ladder you qualify for.
import { levelOf } from '../game/gameUtils.js'
import {
  type Progress,
  type Rank,
  type RankInput,
  type RankStatus,
  type Requirement,
} from './types.js'

const sortLadder = (ranks: Rank[]): Rank[] => [...ranks].sort((a, b) => a.position - b.position)

const progressFrom = (
  skillXp: Record<number, number> | Map<number, number>,
  skillIds: number[],
): Progress => {
  const xp =
    skillXp instanceof Map
      ? skillXp
      : new Map(Object.entries(skillXp).map(([k, v]) => [Number(k), v]))
  const total = [...xp.values()].reduce((a, b) => a + b, 0)

  return {
    overallLevel: levelOf(total),
    skillLevels: new Map(skillIds.map((id) => [id, levelOf(xp.get(id) ?? 0)])),
  }
}

const requirementsOf = (
  rank: RankInput,
  p: Progress,
  skillName: (id: number) => string = (id) => `Skill ${id}`,
): Requirement[] => {
  const out: Requirement[] = []
  if (rank.minOverallLevel > 0) {
    out.push({
      label: `Overall level ${rank.minOverallLevel}`,
      have: p.overallLevel,
      need: rank.minOverallLevel,
      met: p.overallLevel >= rank.minOverallLevel,
    })
  }
  if (rank.anySkillCount > 0) {
    const have = [...p.skillLevels.values()].filter((l) => l >= rank.anySkillLevel).length
    const what = rank.anySkillCount === 1 ? '1 skill' : `${rank.anySkillCount} skills`
    out.push({
      label: `${what} at level ${rank.anySkillLevel}+`,
      have,
      need: rank.anySkillCount,
      met: have >= rank.anySkillCount,
    })
  }
  for (const s of rank.skills) {
    const have = p.skillLevels.get(s.skillId) ?? 0
    out.push({
      label: `${skillName(s.skillId)} level ${s.minLevel}`,
      have,
      need: s.minLevel,
      met: have >= s.minLevel,
    })
  }

  return out
}

const qualifies = (rank: RankInput, p: Progress) => requirementsOf(rank, p).every((r) => r.met)

/** The highest rank whose requirements are all met. Ranks are sorted by position first. */
const rankStatus = (ranks: Rank[], p: Progress): RankStatus => {
  const ladder = sortLadder(ranks)
  let current = -1
  ladder.forEach((r, i) => {
    if (qualifies(r, p)) current = i
  })

  return { current, next: current + 1 < ladder.length ? current + 1 : null }
}

/**
 * Can someone at ladder index `currentIndex` buy an item that needs `minRankId`?
 * Unknown rank ids (shouldn't happen) count as unrestricted.
 */
const meetsRank = (ranks: Rank[], currentIndex: number, minRankId: number | null): boolean => {
  if (minRankId == null) return true

  const need = sortLadder(ranks).findIndex((r) => r.id === minRankId)

  return need < 0 || currentIndex >= need
}

export { meetsRank, progressFrom, qualifies, rankStatus, requirementsOf, sortLadder }
