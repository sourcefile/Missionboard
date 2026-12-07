import { type Skin } from './types'

/** An adventurers' guild quest board. Its styling is in `styles/skins/fantasy.css`. */
const FANTASY_SKIN: Skin = {
  name: 'fantasy',
  label: 'Fantasy',
  themeColor: '#3a2414',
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
  calendar: 'Almanac',
  capacityFull: 'Overcrowded',
  capacityOverflow: 'Crowded',
}

export { FANTASY_SKIN }
