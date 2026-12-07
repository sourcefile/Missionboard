import { type DayPlan } from '../../../../../shared/calendar'
import { type Skin } from '../../../../constants'
import { fmtDay } from '../../boardUtils'
import { type CalendarCell } from '../../types'
import { CapacityMeter } from './CapacityMeter'

interface CalendarDayProps {
  cell: CalendarCell
  skin: Skin
  onSelect: (date: Date) => void
}

/** How many mission names fit in a day cell before "+N more". */
const SHOWN_TITLES = 3

const statusText = ({ status, leftPct }: DayPlan, skin: Skin) => {
  if (status === 'full') return skin.capacityFull
  if (status === 'overflow') return skin.capacityOverflow

  return `${leftPct}% left`
}

/** One day in the month grid: its date, room left and the first few missions. */
export const CalendarDay = ({ cell, skin, onSelect }: CalendarDayProps) => {
  const { date, plan, isToday, isInMonth, isSelected } = cell
  // Daily and weekly missions are on every day, so the cells leave them out; the day's list shows them.
  const { planned } = plan
  const shown = planned.slice(0, SHOWN_TITLES)
  const more = planned.length - shown.length
  const className = `cal-day ${isInMonth ? '' : 'is-other'} ${isToday ? 'is-today' : ''}`

  return (
    <button
      type='button'
      className={className}
      aria-pressed={isSelected}
      aria-label={`${fmtDay(date)}, ${planned.length} planned, ${statusText(plan, skin)}`}
      onClick={() => onSelect(date)}
    >
      <span className='cal-date'>{date.getDate()}</span>
      <CapacityMeter plan={plan} skin={skin} />
      <span className='cal-titles'>
        {shown.map(({ task }) => (
          <span key={task.id} className={`cal-title ${task.done ? 'is-done' : ''}`}>
            {task.title}
          </span>
        ))}
        {more > 0 && <span className='cal-more'>+{more} more</span>}
      </span>
      {planned.length > 0 && <span className='cal-dot' aria-hidden='true' />}
    </button>
  )
}
