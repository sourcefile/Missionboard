import { useEffect, useState } from 'react'
import { applySkin, loadSkin, SKINS, type Skin, type SkinName } from '../../../constants'

type UseSkinReturn = {
  skin: Skin
  skinName: SkinName
  setSkinName: (name: SkinName) => void
}

export const useSkin = (): UseSkinReturn => {
  const [skinName, setSkinName] = useState<SkinName>(loadSkin)

  useEffect(() => {
    applySkin(skinName)
  }, [skinName])

  return { skin: SKINS[skinName], skinName, setSkinName }
}
