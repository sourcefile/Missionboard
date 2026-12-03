type SkinName = 'cyberpunk' | 'fantasy'

/** Everything a look renames: the same data reads as missions and credits, or quests and gold. */
type Skin = {
  name: SkinName
  label: string
  kicker: string
  title: string
  /** Short unit after numbers. */
  currency: string
  currencyName: string
  missions: string
  mission: string
  newMission: string
  level: string
  lv: string
  shop: string
  redeem: string
  log: string
  boot: string
  completed: (credits: number) => string
  levelUp: string
  rankUp: string
  /** The mission type with subtasks. */
  operation: string
  operations: string
  subtaskDone: (credits: number) => string
  operationDone: (bonus: number) => string
}

const SKIN_STORAGE_KEY = 'mb-skin'

const SKINS: Record<SkinName, Skin> = {
  cyberpunk: {
    name: 'cyberpunk',
    label: 'Cyberpunk',
    kicker: '// personal ops terminal',
    title: 'MISSION BOARD',
    currency: 'CR',
    currencyName: 'Credits',
    missions: 'Missions',
    mission: 'mission',
    newMission: '+ New mission',
    level: 'Operator LV',
    lv: 'LV',
    shop: 'Leisure shop',
    redeem: 'Redeem',
    log: 'Credit log',
    boot: 'Booting Mission Board…',
    completed: (c) => `Mission complete. +${c} credits`,
    levelUp: 'Level up!',
    rankUp: "Rank up! You're now",
    operation: 'Operation',
    operations: 'Operations',
    subtaskDone: (c) => `Objective cleared. +${c} credits`,
    operationDone: (b) => `Operation complete! Bonus +${b} credits`,
  },
  fantasy: {
    name: 'fantasy',
    label: 'Fantasy',
    kicker: "~ Adventurers' Guild · notices & bounties ~",
    title: 'Quest Board',
    currency: 'GP',
    currencyName: 'Gold',
    missions: 'Quests',
    mission: 'quest',
    newMission: '+ Post a quest',
    level: 'Hero level',
    lv: 'Lv',
    shop: 'The tavern',
    redeem: 'Buy',
    log: 'Treasury',
    boot: 'Pinning notices to the quest board…',
    completed: (c) => `Quest complete! +${c} gold`,
    levelUp: 'Level up!',
    rankUp: 'You have risen to',
    operation: 'Raid',
    operations: 'Raids',
    subtaskDone: (c) => `Foe vanquished! +${c} gold`,
    operationDone: (b) => `Raid complete! Bonus +${b} gold`,
  },
}

const SKIN_NAMES = Object.keys(SKINS) as SkinName[]

export { SKIN_NAMES, SKIN_STORAGE_KEY, SKINS, type Skin, type SkinName }
