type SkinName = 'cyberpunk' | 'fantasy'

/** Everything a look renames: the same data reads as missions and credits, or quests and gold. */
type Skin = {
  name: SkinName
  label: string
  /** Browser UI colour (`<meta name="theme-color">`), matching the page background. */
  themeColor: string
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
  /** The calendar view's name. */
  calendar: string
  /** Calendar day whose planned missions alone go past the working day. */
  capacityFull: string
  /** Calendar day that only goes past the working day with daily and weekly missions. */
  capacityOverflow: string
}

export type { Skin, SkinName }
