import { SKIN_STORAGE_KEY, type SkinName } from './skins'

const loadSkin = (): SkinName => {
  try {
    const v = localStorage.getItem(SKIN_STORAGE_KEY)
    if (v === 'cyberpunk' || v === 'fantasy') return v
  } catch {
    // Storage can be blocked (private mode, strict settings); fall back to the default look.
  }

  return 'cyberpunk'
}

const applySkin = (name: SkinName) => {
  document.documentElement.dataset.skin = name
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', name === 'fantasy' ? '#3a2414' : '#05060b')
  try {
    localStorage.setItem(SKIN_STORAGE_KEY, name)
  } catch {
    // Storage blocked: the look still applies, it just isn't remembered.
  }
}

export { applySkin, loadSkin }
