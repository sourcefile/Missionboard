import { type CalendarEntry } from '../../../../../shared/calendar'
import { type Skin } from '../../../../constants'
import { TAGS } from '../../boardConstants'
import { fmtDuration } from '../../boardUtils'

interface DayEntryProps {
  entry: CalendarEntry
  skin: Skin
}

const timeFormat = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' })

/** "09:00", "Every day", "1/7 of 3h 30m a week" or "" under a mission's name. */
const entryWhen = ({ task }: CalendarEntry) => {
  if (task.kind === 'daily') return 'Every day'
  if (task.kind === 'weekly')
    return task.durationMin ? `1/7 of ${fmtDuration(task.durationMin)} a week` : 'Every week'
  if (task.kind === 'window' && task.start) return timeFormat.format(new Date(task.start))

  return ''
}

/** One mission in the selected day's list, with the time it takes that day. */
export const DayEntry = ({ entry, skin }: DayEntryProps) => {
  const tag = TAGS[entry.task.kind]

  return (
    <li className={`cal-entry ${entry.task.done ? 'is-done' : ''}`}>
      <span className={`tag ${tag.className}`}>{tag.label ?? skin.operation}</span>
      <span className='cal-entry-title'>{entry.task.title}</span>
      <span className='cal-entry-when'>{entryWhen(entry)}</span>
      <span className='cal-entry-time'>
        {entry.minutes === null ? 'no estimate' : fmtDuration(entry.minutes)}
      </span>
    </li>
  )
}
