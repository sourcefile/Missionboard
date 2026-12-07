import { type Skill } from '../../../../shared/game'
import { type Skin } from '../../../constants'

interface FinderProps {
  skin: Skin
  skills: Skill[]
  query: string
  picked: number[]
  isNarrowing: boolean
  shownCount: number
  tabCount: number
  onQueryChange: (query: string) => void
  onToggleSkill: (id: number) => void
  onClear: () => void
}

/** Search by title and filter by skill, above the missions list. */
export const Finder = ({
  skin,
  skills,
  query,
  picked,
  isNarrowing,
  shownCount,
  tabCount,
  onQueryChange,
  onToggleSkill,
  onClear,
}: FinderProps) => {
  const label = `Search ${skin.mission}s by title`
  const sortedSkills = [...skills].sort((a, b) => a.name.localeCompare(b.name))

  return (
    <div className='finder' role='search' aria-label={`Find ${skin.mission}s`}>
      <div className='finder-search'>
        <input
          type='search'
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') onQueryChange('')
          }}
          placeholder={label}
          aria-label={label}
          maxLength={80}
        />
      </div>
      {skills.length > 0 && (
        <div className='finder-skills' role='group' aria-label='Filter by skill'>
          <span className='label'>Skill</span>
          {sortedSkills.map((s) => (
            <button
              key={s.id}
              type='button'
              className='skill-chip'
              aria-pressed={picked.includes(s.id)}
              onClick={() => onToggleSkill(s.id)}
            >
              {s.name}
            </button>
          ))}
        </div>
      )}
      {isNarrowing && (
        <div className='finder-status' aria-live='polite'>
          <span>
            Showing {shownCount} of {tabCount}
          </span>
          <button type='button' className='link' onClick={onClear}>
            Clear filters
          </button>
        </div>
      )}
    </div>
  )
}
