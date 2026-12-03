import { type Skill } from '../../../../../shared/game'
import { type RankInput, type SkillRequirement } from '../../../../../shared/ranks'
import { SkillRequirementRow } from './SkillRequirementRow'
import { toLevel } from '../../boardUtils'

interface RankFieldsProps {
  rank: RankInput
  index: number
  count: number
  skills: Skill[]
  onChange: (patch: Partial<RankInput>) => void
  onMove: (by: number) => void
  onRemove: () => void
}

/** One rank in the rank editor: names, requirements and move / remove buttons. */
export const RankFields = ({
  rank: r,
  index: i,
  count,
  skills,
  onChange,
  onMove,
  onRemove,
}: RankFieldsProps) => {
  const setSkill = (j: number, patch: Partial<SkillRequirement>) =>
    onChange({ skills: r.skills.map((x, k) => (k === j ? { ...x, ...patch } : x)) })

  const addSkill = () => {
    const free = skills.find((sk) => !r.skills.some((x) => x.skillId === sk.id))
    if (free) onChange({ skills: [...r.skills, { skillId: free.id, minLevel: 2 }] })
  }

  return (
    <fieldset className='rank-row'>
      <legend className='label'>Rank {i + 1}</legend>
      <div className='row'>
        <label className='field'>
          <span className='label'>Cyberpunk name</span>
          <input
            value={r.nameCyberpunk}
            maxLength={40}
            required
            onChange={(e) => onChange({ nameCyberpunk: e.target.value })}
          />
        </label>
        <label className='field'>
          <span className='label'>Fantasy name</span>
          <input
            value={r.nameFantasy}
            maxLength={40}
            required
            onChange={(e) => onChange({ nameFantasy: e.target.value })}
          />
        </label>
      </div>
      <div className='req-line'>
        <span>Overall level at least</span>
        <input
          className='num-in'
          type='number'
          min={0}
          max={100}
          value={r.minOverallLevel}
          aria-label={`Rank ${i + 1} overall level`}
          onChange={(e) => onChange({ minOverallLevel: toLevel(e.target.value) })}
        />
      </div>
      <div className='req-line'>
        <span>At least</span>
        <input
          className='num-in'
          type='number'
          min={0}
          max={50}
          value={r.anySkillCount}
          aria-label={`Rank ${i + 1} number of skills`}
          onChange={(e) => onChange({ anySkillCount: toLevel(e.target.value) })}
        />
        <span>skills at level</span>
        <input
          className='num-in'
          type='number'
          min={0}
          max={100}
          value={r.anySkillLevel}
          aria-label={`Rank ${i + 1} skill level`}
          onChange={(e) => onChange({ anySkillLevel: toLevel(e.target.value) })}
        />
      </div>
      {r.skills.map((s, j) => (
        <SkillRequirementRow
          key={j}
          requirement={s}
          skills={skills}
          onChange={(patch) => setSkill(j, patch)}
          onRemove={() => onChange({ skills: r.skills.filter((_, k) => k !== j) })}
        />
      ))}
      <div className='rank-row-actions'>
        {skills.length > 0 && (
          <button type='button' className='btn-ghost btn-xs' onClick={addSkill}>
            + Specific skill
          </button>
        )}
        <span className='spacer' />
        <button
          type='button'
          className='btn-ghost btn-xs'
          disabled={i === 0}
          onClick={() => onMove(-1)}
          aria-label={`Move rank ${i + 1} lower`}
        >
          ↑
        </button>
        <button
          type='button'
          className='btn-ghost btn-xs'
          disabled={i === count - 1}
          onClick={() => onMove(1)}
          aria-label={`Move rank ${i + 1} higher`}
        >
          ↓
        </button>
        <button
          type='button'
          className='btn-danger btn-xs'
          disabled={count === 1}
          onClick={onRemove}
        >
          Remove
        </button>
      </div>
    </fieldset>
  )
}
