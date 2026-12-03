import { MAX_SKILLS_PER_TASK, type Skill } from '../../../../../shared/game'
import { type XpRow } from '../../types'

interface SkillXpFieldsProps {
  isOperation: boolean
  rows: XpRow[]
  skills: Skill[]
  onChange: (i: number, patch: Partial<XpRow>) => void
}

export const SkillXpFields = ({ isOperation, rows, skills, onChange }: SkillXpFieldsProps) => (
  <fieldset className='xp-set'>
    <legend className='label'>
      {isOperation ? 'Bonus skill XP' : 'Skill XP'} · up to {MAX_SKILLS_PER_TASK}
    </legend>
    {rows.map((r, i) => (
      <div key={i} className='xp-row'>
        <select
          aria-label={`Skill ${i + 1}`}
          value={r.skillId}
          onChange={(e) => onChange(i, { skillId: e.target.value })}
        >
          <option value=''>No skill</option>
          {skills.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <input
          aria-label={`XP for skill ${i + 1}`}
          type='number'
          min={1}
          value={r.amount}
          onChange={(e) => onChange(i, { amount: e.target.value })}
        />
      </div>
    ))}
  </fieldset>
)
