import { DEFAULT_SKIN, SKIN_NAMES, SKIN_STORAGE_KEY, SKINS } from './skinsConstants'
import { type SkinName } from './types'

const isSkinName = (value: string | null): value is SkinName =>
  SKIN_NAMES.includes(value as SkinName)

const loadSkin = (): SkinName => {
  try {
    const v = localStorage.getItem(SKIN_STORAGE_KEY)
    if (isSkinName(v)) return v
  } catch {
    // Storage can be blocked (private mode, strict settings); fall back to the default look.
  }

  return DEFAULT_SKIN
}

const applySkin = (name: SkinName) => {
  document.documentElement.dataset.skin = name
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', SKINS[name].themeColor)
  try {
    localStorage.setItem(SKIN_STORAGE_KEY, name)
  } catch {
    // Storage blocked: the look still applies, it just isn't remembered.
  }
}

export { applySkin, loadSkin }
