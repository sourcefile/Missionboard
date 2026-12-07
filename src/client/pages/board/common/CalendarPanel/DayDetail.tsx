import { WORKDAY_MINUTES, type CalendarEntry, type DayPlan } from '../../../../../shared/calendar'
import { type Skin } from '../../../../constants'
import { fmtDuration } from '../../boardUtils'
import { CapacityMeter } from './CapacityMeter'
import { DayEntry } from './DayEntry'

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

const summaryOf = (plan: DayPlan, skin: Skin) => {
  if (plan.status === 'full')
    return `${skin.capacityFull}: ${fmtDuration(plan.plannedMinutes)} planned in an 8h day`
  if (plan.status === 'overflow')
    return `${skin.capacityOverflow}: ${fmtDuration(plan.overMinutes)} over with daily & weekly`

  return `${fmtDuration(WORKDAY_MINUTES - plan.plannedMinutes - plan.routineMinutes)} free of 8h`
}

interface EntryGroupProps {
  title: string
  minutes: number
  entries: CalendarEntry[]
  skin: Skin
}

const EntryGroup = ({ title, minutes, entries, skin }: EntryGroupProps) => (
  <div className='cal-group'>
    <div className='cal-group-head'>
      <span>{title}</span>
      <span>{fmtDuration(minutes)}</span>
    </div>
    <ul className='cal-entries'>
      {entries.map((entry) => (
        <DayEntry key={entry.task.id} entry={entry} skin={skin} />
      ))}
    </ul>
  </div>
)

/** The selected day: planned missions, then daily and weekly ones, and how much of 8h is left. */
export const DayDetail = ({ date, plan, skin }: DayDetailProps) => (
  <div className='cal-detail' aria-live='polite'>
    <div className='cal-detail-head'>
      <h3>{dateFormat.format(date)}</h3>
      <CapacityMeter plan={plan} skin={skin} />
      <span className={`hint cal-summary cal-summary-${plan.status}`}>{summaryOf(plan, skin)}</span>
    </div>
    {plan.planned.length > 0 ? (
      <EntryGroup
        title='Planned'
        minutes={plan.plannedMinutes}
        entries={plan.planned}
        skin={skin}
      />
    ) : (
      <p className='hint cal-empty'>Nothing planned. Give a {skin.mission} a day to see it here.</p>
    )}
    {plan.routines.length > 0 && (
      <EntryGroup
        title='Daily & weekly'
        minutes={plan.routineMinutes}
        entries={plan.routines}
        skin={skin}
      />
    )}
  </div>
)
