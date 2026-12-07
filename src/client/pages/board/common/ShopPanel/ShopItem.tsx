import { type Reward } from '../../../../../shared/game'
import { type Rank } from '../../../../../shared/ranks'
import { type Skin } from '../../../../constants'
import { rankName } from '../../boardUtils'

interface ShopItemProps {
  reward: Reward
  /** The rank this item needs, if any. */
  need?: Rank
  isUnlocked: boolean
  balance: number
  skin: Skin
  isConfirming: boolean
  onEdit: () => void
  onAskRemove: () => void
  onKeep: () => void
  onRemove: () => void
  onRedeem: () => void
}

export const ShopItem = ({
  reward: r,
  need,
  isUnlocked,
  balance,
  skin,
  isConfirming,
  onEdit,
  onAskRemove,
  onKeep,
  onRemove,
  onRedeem,
}: ShopItemProps) => {
  const short = r.cost - balance
  const needName = need ? rankName(need, skin.name) : ''
  const lockTitle = isUnlocked ? `Requires ${needName}, which you have` : `Unlocks at ${needName}`
  const buyTitle = !isUnlocked
    ? `Reach ${needName} to unlock`
    : short > 0
      ? `Need ${short} more ${skin.currencyName.toLowerCase()}`
      : undefined
  const buyLabel = !isUnlocked ? 'Locked' : short > 0 ? `−${short}` : skin.redeem

  return (
    <div className={`shop-item ${isUnlocked ? '' : 'is-locked'}`}>
      <span className='shop-name'>
        {r.name}
        {need && (
          <span className={`rank-lock ${isUnlocked ? 'rank-lock-ok' : ''}`} title={lockTitle}>
            {isUnlocked ? '' : 'Needs '}
            {needName}
          </span>
        )}
      </span>
      <span className='shop-cost'>
        {r.cost} {skin.currency}
      </span>
      {isConfirming ? (
        <>
          <button className='btn-danger btn-xs' onClick={onRemove}>
            Remove
          </button>
          <button className='btn-ghost btn-xs' onClick={onKeep}>
            Keep
          </button>
        </>
      ) : (
        <>
          <button
            className='btn-buy btn-xs'
            disabled={!isUnlocked || short > 0}
            title={buyTitle}
            onClick={onRedeem}
          >
            {buyLabel}
          </button>
          <button className='btn-ghost btn-xs' aria-label={`Edit ${r.name}`} onClick={onEdit}>
            Edit
          </button>
          <button
            className='btn-ghost btn-xs'
            aria-label={`Remove ${r.name}`}
            onClick={onAskRemove}
          >
            ×
          </button>
        </>
      )}
    </div>
  )
}
