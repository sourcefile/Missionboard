import { type ReactNode } from 'react'
import { type Task } from '../../../../shared/game'
import { type Skin } from '../../../constants'
import { GROUPS } from '../boardConstants'
import { type Filter } from '../types'

interface MissionListProps {
  list: Task[]
  filter: Filter
  skin: Skin
  query: string
  needle: string
  pickedNames: string[]
  isNarrowing: boolean
  tabCount: number
  renderCard: (task: Task) => ReactNode
  onClearFilters: () => void
}

export const MissionList = ({
  list,
  filter,
  skin,
  query,
  needle,
  pickedNames,
  isNarrowing,
  tabCount,
  renderCard,
  onClearFilters,
}: MissionListProps) => {
  const mission = skin.mission

  if (list.length === 0 && isNarrowing && tabCount > 0) {
    return (
      <div className='empty'>
        <strong>No {mission}s match</strong>
        {needle && (
          <>
            Nothing in this tab has “{query.trim()}” in its title
            {pickedNames.length ? ' and' : '.'}{' '}
          </>
        )}
        {pickedNames.length > 0 && (
          <>
            {needle ? 'gives' : 'Nothing in this tab gives'} XP to {pickedNames.join(' or ')}.{' '}
          </>
        )}
        <button type='button' className='link' onClick={onClearFilters}>
          Clear filters
        </button>
      </div>
    )
  }

  if (list.length === 0) {
    return (
      <div className='empty'>
        <strong>
          {filter === 'done' ? `No completed ${mission}s yet` : `No active ${mission}s here`}
        </strong>
        {filter === 'done'
          ? `Hit the square next to a ${mission} when you finish it to collect its ${skin.currencyName.toLowerCase()} and XP.`
          : `Add one with “${skin.newMission.replace('+ ', '')}”. Timed ones have a duration or a start and end time, daily and weekly ones come back every day or week, ${skin.operations.toLowerCase()} are split into subtasks with a bonus at the end, and extra ones have no deadline.`}
      </div>
    )
  }

  if (filter !== 'open' && filter !== 'routine') return <>{list.map(renderCard)}</>

  return (
    <>
      {GROUPS.map(({ label: groupLabel, match }) => {
        const rows = list.filter(match)
        const label = groupLabel ?? skin.operations
        if (rows.length === 0) return null

        return (
          <div key={label} className='group-block'>
            <div className='group'>
              {label} <span>{rows.length}</span>
            </div>
            {rows.map(renderCard)}
          </div>
        )
      })}
    </>
  )
}
