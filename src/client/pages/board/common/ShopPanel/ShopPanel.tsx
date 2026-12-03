import { useState } from 'react'
import { type Reward, type RewardInput } from '../../../../../shared/game'
import { meetsRank, type Rank } from '../../../../../shared/ranks'
import { type Skin } from '../../../../constants'
import { RewardForm } from './RewardForm'
import { ShopItem } from './ShopItem'

interface ShopPanelProps {
  rewards: Reward[]
  /** Sorted, lowest first. */
  ranks: Rank[]
  currentRank: number
  balance: number
  skin: Skin
  onAdd: (reward: RewardInput) => Promise<boolean>
  onUpdate: (id: number, reward: RewardInput) => Promise<boolean>
  onRemove: (id: number) => Promise<boolean>
  onRedeem: (reward: Reward) => Promise<boolean>
}

export const ShopPanel = ({
  rewards,
  ranks,
  currentRank,
  balance,
  skin,
  onAdd,
  onUpdate,
  onRemove,
  onRedeem,
}: ShopPanelProps) => {
  const [editing, setEditing] = useState<number | 'new' | null>(null)
  const [confirming, setConfirming] = useState<number | null>(null)

  const rankOf = (id: number | null) => (id == null ? undefined : ranks.find((r) => r.id === id))

  const handleAdd = async (reward: RewardInput) => {
    if (await onAdd(reward)) setEditing(null)
  }

  const handleUpdate = async (id: number, reward: RewardInput) => {
    if (await onUpdate(id, reward)) setEditing(null)
  }

  const handleRemove = (id: number) => {
    setConfirming(null)
    void onRemove(id)
  }

  return (
    <section className='panel' aria-labelledby='shop-h'>
      <div className='panel-head'>
        <h2 id='shop-h'>{skin.shop}</h2>
        <span className='hint'>
          Balance {balance} {skin.currency}
        </span>
      </div>
      <div className='shop'>
        {rewards.length === 0 && (
          <div className='empty'>
            <strong>Nothing in the shop</strong>Add a leisure activity and its price.
          </div>
        )}
        {rewards.map((r) =>
          editing === r.id ? (
            <RewardForm
              key={r.id}
              initial={r}
              ranks={ranks}
              skin={skin}
              submitLabel='Save'
              onCancel={() => setEditing(null)}
              onSubmit={(reward) => handleUpdate(r.id, reward)}
            />
          ) : (
            <ShopItem
              key={r.id}
              reward={r}
              need={rankOf(r.minRankId)}
              isUnlocked={meetsRank(ranks, currentRank, r.minRankId)}
              balance={balance}
              skin={skin}
              isConfirming={confirming === r.id}
              onEdit={() => {
                setConfirming(null)
                setEditing(r.id)
              }}
              onAskRemove={() => setConfirming(r.id)}
              onKeep={() => setConfirming(null)}
              onRemove={() => handleRemove(r.id)}
              onRedeem={() => void onRedeem(r)}
            />
          ),
        )}
      </div>
      {editing === 'new' ? (
        <RewardForm
          ranks={ranks}
          skin={skin}
          submitLabel='Add'
          onCancel={() => setEditing(null)}
          onSubmit={handleAdd}
        />
      ) : (
        <button className='btn-ghost' onClick={() => setEditing('new')}>
          + Add activity
        </button>
      )}
    </section>
  )
}
