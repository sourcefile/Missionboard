import { MAX_SKILLS_PER_TASK, type Skill } from '../../../../../shared/game'
import { type SubtaskRow } from '../../types'

interface SubtaskSkillsProps {
  row: SubtaskRow
  index: number
  skills: Skill[]
  onToggle: (skillId: number) => void
  onXpChange: (skillId: number, amount: string) => void
}

/** Skill chips for one subtask; a picked chip gets an XP input next to it. */
export const SubtaskSkills = ({ row, index, skills, onToggle, onXpChange }: SubtaskSkillsProps) => (
  <div
    className='sub-skills'
    role='group'
    aria-label={`Skills for subtask ${index + 1}, up to ${MAX_SKILLS_PER_TASK}`}
  >
    <span className='label'>XP · up to {MAX_SKILLS_PER_TASK}</span>
    {skills.map((s) => {
      const grant = row.xp.find((x) => x.skillId === s.id)

      return (
        <span key={s.id} className={`sub-skill ${grant ? 'on' : ''}`}>
          <button
            type='button'
            className='skill-chip'
            aria-pressed={Boolean(grant)}
            disabled={!grant && row.xp.length >= MAX_SKILLS_PER_TASK}
            onClick={() => onToggle(s.id)}
          >
            {s.name}
          </button>
          {grant && (
            <input
              aria-label={`XP for ${s.name} on subtask ${index + 1}`}
              className='sub-xp'
              type='number'
              min={1}
              value={grant.amount}
              onChange={(e) => onXpChange(s.id, e.target.value)}
            />
          )}
        </span>
      )
    })}
  </div>
)
