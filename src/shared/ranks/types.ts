type SkillRequirement = {
  skillId: number
  minLevel: number
}

type RankInput = {
  /** Set when editing an existing rank, so shop items that require it keep pointing at it. */
  id?: number
  nameCyberpunk: string
  nameFantasy: string
  /** Overall (operator / hero) level, from total XP across all skills. 0 = no requirement. */
  minOverallLevel: number
  /** "At least `anySkillCount` skills at level `anySkillLevel` or higher". 0 count = no requirement. */
  anySkillCount: number
  anySkillLevel: number
  /** Specific skills that must reach a level. */
  skills: SkillRequirement[]
}

type Rank = RankInput & {
  id: number
  /** 0 = lowest rank. */
  position: number
}

type Requirement = {
  label: string
  have: number
  need: number
  met: boolean
}

type Progress = {
  overallLevel: number
  skillLevels: Map<number, number>
}

type RankStatus = {
  /** Index into the sorted ladder, or -1 if not even the first rank is met. */
  current: number
  next: number | null
}

export type { Progress, Rank, RankInput, RankStatus, Requirement, SkillRequirement }
