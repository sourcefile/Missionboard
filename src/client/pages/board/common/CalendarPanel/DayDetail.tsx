import { WORKDAY_MINUTES, type CalendarEntry, type DayPlan } from '../../../../../shared/calendar'
import { type Skin } from '../../../../constants'
import { TAGS } from '../../boardConstants'
import { fmtDuration } from '../../boardUtils'
import { CapacityMeter } from './CapacityMeter'

interface DayDetailProps {
  date: Date
  plan: DayPlan
  skin: Skin
}

const dateFormat = new Intl.DateTimeFormat(undefined, {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

const timeFormat = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' })

/** "09:00", "Every day" or "" in front of a mission's name. */
const entryWhen = ({ task, isRoutine }: CalendarEntry) => {
  if (isRoutine) return 'Every day'
  if (task.kind === 'window' && task.start) return timeFormat.format(new Date(task.start))

  return ''
}

/** The selected day: everything planned on it and how much of the working day is left. */
export const DayDetail = ({ date, plan, skin }: DayDetailProps) => {
  const summary =
    plan.overMinutes > 0
      ? `${fmtDuration(plan.overMinutes)} over an 8h day`
      : `${fmtDuration(WORKDAY_MINUTES - plan.usedMinutes)} free of 8h`

  return (
    <div className='cal-detail' aria-live='polite'>
      <div className='cal-detail-head'>
        <h3>{dateFormat.format(date)}</h3>
        <CapacityMeter plan={plan} />
        <span className='hint'>{summary}</span>
      </div>
      {plan.entries.length === 0 && (
        <p className='hint cal-empty'>
          Nothing planned. Give a {skin.mission} a day to see it here.
        </p>
      )}
      <ul className='cal-entries'>
        {plan.entries.map((entry) => {
          const tag = TAGS[entry.task.kind]

          return (
            <li key={entry.task.id} className={`cal-entry ${entry.task.done ? 'is-done' : ''}`}>
              <span className={`tag ${tag.className}`}>{tag.label ?? skin.operation}</span>
              <span className='cal-entry-title'>{entry.task.title}</span>
              <span className='cal-entry-when'>{entryWhen(entry)}</span>
              <span className='cal-entry-time'>
                {entry.minutes === null ? 'no estimate' : fmtDuration(entry.minutes)}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
