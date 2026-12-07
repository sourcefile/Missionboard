import { useState, type FormEvent } from 'react'
import { type Skill } from '../../../../../shared/game'
import { MAX_RANKS, type Rank, type RankInput } from '../../../../../shared/ranks'
import { RankFields } from './RankFields'

interface RankEditorProps {
  ranks: Rank[]
  skills: Skill[]
  onSave: (ranks: RankInput[]) => Promise<void>
  onCancel: () => void
}

/** A rank being edited, with a stable key so inputs keep focus while ranks move. */
type Draft = RankInput & { key: number }

let nextKey = 1

const toDraft = (r: RankInput): Draft => ({
  ...r,
  skills: r.skills.map((s) => ({ ...s })),
  key: nextKey++,
})

const blankDraft = (): Draft =>
  toDraft({
    nameCyberpunk: '',
    nameFantasy: '',
    minOverallLevel: 0,
    anySkillCount: 0,
    anySkillLevel: 1,
    skills: [],
  })

export const RankEditor = ({ ranks, skills, onSave, onCancel }: RankEditorProps) => {
  const [draft, setDraft] = useState<Draft[]>(() => ranks.map(toDraft))
  const [isBusy, setIsBusy] = useState(false)

  const update = (key: number, patch: Partial<RankInput>) =>
    setDraft((d) => d.map((r) => (r.key === key ? { ...r, ...patch } : r)))

  const move = (i: number, by: number) =>
    setDraft((d) => {
      const n = [...d]
      const [x] = n.splice(i, 1)
      n.splice(i + by, 0, x!)

      return n
    })

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setIsBusy(true)
    try {
      await onSave(draft.map(({ key: _key, ...r }) => r))
    } finally {
      setIsBusy(false)
    }
  }

  return (
    <form className='rank-editor' onSubmit={handleSubmit}>
      <p className='hint'>
        Ranks go from lowest (top) to highest (bottom). You reach a rank when all of its
        requirements are met. Leave a number at 0 for no requirement.
      </p>
      {draft.map((r, i) => (
        <RankFields
          key={r.key}
          rank={r}
          index={i}
          count={draft.length}
          skills={skills}
          onChange={(patch) => update(r.key, patch)}
          onMove={(by) => move(i, by)}
          onRemove={() => setDraft((d) => d.filter((x) => x.key !== r.key))}
        />
      ))}
      <div className='mform-actions'>
        <button
          type='button'
          className='btn-ghost'
          disabled={draft.length >= MAX_RANKS}
          onClick={() => setDraft((d) => [...d, blankDraft()])}
        >
          + Add rank
        </button>
        <span className='spacer' />
        <button type='button' className='btn-ghost' onClick={onCancel}>
          Cancel
        </button>
        <button type='submit' className='btn-primary' disabled={isBusy}>
          Save ranks
        </button>
      </div>
    </form>
  )
}
