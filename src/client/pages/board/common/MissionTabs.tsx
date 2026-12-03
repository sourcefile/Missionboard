import { FILTERS } from '../boardConstants'
import { type Filter } from '../types'

interface MissionTabsProps {
  filter: Filter
  /** The look's name for operations / raids. */
  operationsLabel: string
  onChange: (filter: Filter) => void
}

export const MissionTabs = ({ filter, operationsLabel, onChange }: MissionTabsProps) => (
  <div className='tabs' role='tablist'>
    {FILTERS.map(({ filter: f, label }) => (
      <button key={f} role='tab' aria-selected={filter === f} onClick={() => onChange(f)}>
        {label ?? operationsLabel}
      </button>
    ))}
  </div>
)
