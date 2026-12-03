import { MAX_SUBTASKS, type Skill } from '../../../../../shared/game'
import { type SubtaskRow } from '../../types'
import { SubtaskSkills } from './SubtaskSkills'

interface SubtaskFieldsProps {
  subs: SubtaskRow[]
  skills: Skill[]
  currency: string
  onChange: (i: number, patch: Partial<SubtaskRow>) => void
  onAdd: () => void
  onRemove: (i: number) => void
  onToggleSkill: (i: number, skillId: number) => void
  onXpChange: (i: number, skillId: number, amount: string) => void
}

export const SubtaskFields = ({
  subs,
  skills,
  currency,
  onChange,
  onAdd,
  onRemove,
  onToggleSkill,
  onXpChange,
}: SubtaskFieldsProps) => (
  <fieldset className='sub-set'>
    <legend className='label'>Subtasks · each pays out when you tick it off</legend>
    <div className='sub-row sub-head' aria-hidden='true'>
      <span>Subtask</span>
      <span>{currency}</span>
      <span />
    </div>
    {subs.map((r, i) => (
      <div key={r.id ?? `new-${i}`} className='sub-item'>
        <div className='sub-row'>
          <input
            aria-label={`Subtask ${i + 1}`}
            maxLength={140}
            value={r.title}
            onChange={(e) => onChange(i, { title: e.target.value })}
            placeholder={`Subtask ${i + 1}`}
          />
          <input
            aria-label={`${currency} for subtask ${i + 1}`}
            className='sub-num'
            type='number'
            min={0}
            value={r.credits}
            onChange={(e) => onChange(i, { credits: e.target.value })}
            title={currency}
          />
          <button
            type='button'
            className='btn-ghost btn-xs'
            aria-label={`Remove subtask ${i + 1}`}
            disabled={subs.length <= 1}
            onClick={() => onRemove(i)}
          >
            ×
          </button>
        </div>
        {skills.length > 0 && (
          <SubtaskSkills
            row={r}
            index={i}
            skills={skills}
            onToggle={(skillId) => onToggleSkill(i, skillId)}
            onXpChange={(skillId, amount) => onXpChange(i, skillId, amount)}
          />
        )}
      </div>
    ))}
    {subs.length < MAX_SUBTASKS && (
      <button type='button' className='link' onClick={onAdd}>
        + Add subtask
      </button>
    )}
  </fieldset>
)
