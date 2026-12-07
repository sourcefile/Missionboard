import { type Skin } from './types'

/** The default look: a neon ops terminal. Its styling is in `styles/skins/cyberpunk.css`. */
const CYBERPUNK_SKIN: Skin = {
  name: 'cyberpunk',
  label: 'Cyberpunk',
  themeColor: '#05060b',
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
  calendar: 'Calendar',
  capacityFull: 'Overload',
  capacityOverflow: 'Overflow',
}

export { CYBERPUNK_SKIN }
