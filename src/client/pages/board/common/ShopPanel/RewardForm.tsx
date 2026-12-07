import { useState, type FormEvent } from 'react'
import { type Reward, type RewardInput } from '../../../../../shared/game'
import { type Rank } from '../../../../../shared/ranks'
import { type Skin } from '../../../../constants'
import { rankName } from '../../boardUtils'

interface RewardFormProps {
  initial?: Reward
  ranks: Rank[]
  skin: Skin
  submitLabel: string
  onSubmit: (reward: RewardInput) => Promise<void>
  onCancel: () => void
}

export const RewardForm = ({
  initial,
  ranks,
  skin,
  submitLabel,
  onSubmit,
  onCancel,
}: RewardFormProps) => {
  const [name, setName] = useState(initial?.name ?? '')
  const [cost, setCost] = useState(initial ? String(initial.cost) : '')
  const [rank, setRank] = useState(initial?.minRankId == null ? '' : String(initial.minRankId))
  const [isBusy, setIsBusy] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setIsBusy(true)
    try {
      await onSubmit({
        name: name.trim(),
        cost: Math.round(Number(cost)),
        minRankId: rank ? Number(rank) : null,
      })
    } finally {
      setIsBusy(false)
    }
  }

  return (
    <form className='reward-form' onSubmit={handleSubmit}>
      <label className='field'>
        <span className='label'>Activity</span>
        <input
          value={name}
          required
          maxLength={60}
          placeholder='e.g. 1 hour gaming'
          onChange={(e) => setName(e.target.value)}
          autoFocus
        />
      </label>
      <div className='row'>
        <label className='field'>
          <span className='label'>Price ({skin.currency})</span>
          <input
            type='number'
            min={1}
            required
            value={cost}
            onChange={(e) => setCost(e.target.value)}
          />
        </label>
        <label className='field'>
          <span className='label'>Minimum rank</span>
          <select value={rank} onChange={(e) => setRank(e.target.value)}>
            <option value=''>Anyone</option>
            {ranks.map((r, i) => (
              <option key={r.id} value={r.id}>
                {i + 1}. {rankName(r, skin.name)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className='mform-actions'>
        <button type='button' className='btn-ghost btn-xs' onClick={onCancel}>
          Cancel
        </button>
        <button type='submit' className='btn-primary btn-xs' disabled={isBusy}>
          {submitLabel}
        </button>
      </div>
    </form>
  )
}
