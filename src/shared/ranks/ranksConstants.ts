import { type RankInput } from './types.js'

const MAX_RANKS = 12

/** Four example ranks, seeded once. */
const DEFAULT_RANKS: RankInput[] = [
  {
    nameCyberpunk: 'Street Kid',
    nameFantasy: 'Peasant',
    minOverallLevel: 0,
    anySkillCount: 0,
    anySkillLevel: 0,
    skills: [],
  },
  {
    nameCyberpunk: 'Runner',
    nameFantasy: 'Squire',
    minOverallLevel: 2,
    anySkillCount: 1,
    anySkillLevel: 1,
    skills: [],
  },
  {
    nameCyberpunk: 'Netrunner',
    nameFantasy: 'Knight',
    minOverallLevel: 4,
    anySkillCount: 2,
    anySkillLevel: 2,
    skills: [],
  },
  {
    nameCyberpunk: 'Chrome Legend',
    nameFantasy: 'Champion of the Realm',
    minOverallLevel: 7,
    anySkillCount: 3,
    anySkillLevel: 3,
    skills: [],
  },
]

export { DEFAULT_RANKS, MAX_RANKS }
