import { type Skill } from '../../../../../shared/game'
import { type SkillRequirement } from '../../../../../shared/ranks'
import { toLevel } from '../../boardUtils'

interface SkillRequirementRowProps {
  requirement: SkillRequirement
  skills: Skill[]
  onChange: (patch: Partial<SkillRequirement>) => void
  onRemove: () => void
}

export const SkillRequirementRow = ({
  requirement,
  skills,
  onChange,
  onRemove,
}: SkillRequirementRowProps) => (
  <div className='req-line'>
    <select
      aria-label='Skill'
      value={requirement.skillId}
      onChange={(e) => onChange({ skillId: Number(e.target.value) })}
    >
      {skills.map((sk) => (
        <option key={sk.id} value={sk.id}>
          {sk.name}
        </option>
      ))}
    </select>
    <span>at level</span>
    <input
      className='num-in'
      type='number'
      min={1}
      max={100}
      value={requirement.minLevel}
      aria-label='Required level'
      onChange={(e) => onChange({ minLevel: Math.max(1, toLevel(e.target.value)) })}
    />
    <button
      type='button'
      className='btn-ghost btn-xs'
      aria-label='Remove skill requirement'
      onClick={onRemove}
    >
      ×
    </button>
  </div>
)
