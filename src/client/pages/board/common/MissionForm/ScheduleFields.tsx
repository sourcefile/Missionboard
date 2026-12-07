import { type TaskKind } from '../../../../../shared/game'
import { PlanFields } from './PlanFields'

interface ScheduleFieldsProps {
  kind: TaskKind
  duration: string
  day: string
  start: string
  end: string
  estimate: string
  onDurationChange: (duration: string) => void
  onDayChange: (day: string) => void
  onStartChange: (start: string) => void
  onEndChange: (end: string) => void
  onEstimateChange: (estimate: string) => void
}

/** The "when" inputs that belong to the picked mission type. */
export const ScheduleFields = ({
  kind,
  duration,
  day,
  start,
  end,
  estimate,
  onDurationChange,
  onDayChange,
  onStartChange,
  onEndChange,
  onEstimateChange,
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
        <p className='hint field-hint'>
          {kind === 'daily'
            ? "Refreshes at midnight once you've completed it."
            : "Refreshes on the first day of the week once you've completed it."}
        </p>
      </div>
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
