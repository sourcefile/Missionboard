import { type TaskKind } from '../../../../../shared/game'
import { PlanFields } from './PlanFields'
import { RoutineFields } from './RoutineFields'

interface ScheduleFieldsProps {
  kind: TaskKind
  duration: string
  day: string
  start: string
  end: string
  estimate: string
  weekday: string
  onDurationChange: (duration: string) => void
  onDayChange: (day: string) => void
  onStartChange: (start: string) => void
  onEndChange: (end: string) => void
  onEstimateChange: (estimate: string) => void
  onWeekdayChange: (weekday: string) => void
}

/** The "when" inputs that belong to the picked mission type. */
export const ScheduleFields = ({
  kind,
  duration,
  day,
  start,
  end,
  estimate,
  weekday,
  onDurationChange,
  onDayChange,
  onStartChange,
  onEndChange,
  onEstimateChange,
  onWeekdayChange,
}: ScheduleFieldsProps) => {
  if (kind === 'extra' || kind === 'operation') {
    return (
      <PlanFields
        day={day}
        estimate={estimate}
        onDayChange={onDayChange}
        onEstimateChange={onEstimateChange}
      />
    )
  }

  if (kind === 'duration') {
    return (
      <div className='row'>
        <label className='field'>
          <span className='label'>Duration (minutes)</span>
          <input
            id='m-duration'
            type='number'
            min={1}
            required
            value={duration}
            onChange={(e) => onDurationChange(e.target.value)}
          />
        </label>
        <label className='field'>
          <span className='label'>Planned day (optional)</span>
          <input id='m-day' type='date' value={day} onChange={(e) => onDayChange(e.target.value)} />
        </label>
      </div>
    )
  }

  if (kind === 'daily' || kind === 'weekly') {
    return (
      <RoutineFields
        kind={kind}
        duration={duration}
        weekday={weekday}
        onDurationChange={onDurationChange}
        onWeekdayChange={onWeekdayChange}
      />
    )
  }

  if (kind !== 'window') return null

  return (
    <div className='row'>
      <label className='field'>
        <span className='label'>Start</span>
        <input
          id='m-start'
          type='datetime-local'
          required
          value={start}
          onChange={(e) => onStartChange(e.target.value)}
        />
      </label>
      <label className='field'>
        <span className='label'>End</span>
        <input
          id='m-end'
          type='datetime-local'
          required
          value={end}
          onChange={(e) => onEndChange(e.target.value)}
        />
      </label>
    </div>
  )
}
