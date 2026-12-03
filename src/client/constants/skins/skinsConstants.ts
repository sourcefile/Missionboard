import { CYBERPUNK_SKIN } from './cyberpunkSkin'
import { FANTASY_SKIN } from './fantasySkin'
import { type Skin, type SkinName } from './types'

const SKIN_STORAGE_KEY = 'mb-skin'

const DEFAULT_SKIN: SkinName = 'cyberpunk'

const SKINS: Record<SkinName, Skin> = {
  cyberpunk: CYBERPUNK_SKIN,
  fantasy: FANTASY_SKIN,
}

const SKIN_NAMES = Object.keys(SKINS) as SkinName[]

export { DEFAULT_SKIN, SKIN_NAMES, SKIN_STORAGE_KEY, SKINS }
