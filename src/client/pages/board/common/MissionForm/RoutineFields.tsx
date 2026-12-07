import { type RecurringKind } from '../../../../../shared/game'
import { WEEKDAY_NAMES } from '../../boardConstants'

interface RoutineFieldsProps {
  kind: RecurringKind
  duration: string
  /** `getDay()` index as a string, or '' for no preferred day. */
  weekday: string
  onDurationChange: (duration: string) => void
  onWeekdayChange: (weekday: string) => void
}

/** Optional duration for daily and weekly missions, plus a preferred day for weekly ones. */
export const RoutineFields = ({
  kind,
  duration,
  weekday,
  onDurationChange,
  onWeekdayChange,
}: RoutineFieldsProps) => (
  <div className='row'>
    <label className='field'>
      <span className='label'>Duration in minutes (optional)</span>
      <input
        id='m-duration'
        type='number'
        min={1}
        value={duration}
        onChange={(e) => onDurationChange(e.target.value)}
        placeholder='No set time'
      />
    </label>
    {kind === 'weekly' && (
      <label className='field'>
        <span className='label'>Preferred day (optional)</span>
        <select id='m-weekday' value={weekday} onChange={(e) => onWeekdayChange(e.target.value)}>
          <option value=''>Any day</option>
          {WEEKDAY_NAMES.map((name, i) => (
            <option key={name} value={String(i)}>
              {name}
            </option>
          ))}
        </select>
      </label>
    )}
    <p className='hint field-hint'>
      {kind === 'daily'
        ? "Refreshes at midnight once you've completed it."
        : "Refreshes on the first day of the week once you've completed it. With a preferred day it shows on the calendar."}
    </p>
  </div>
)
