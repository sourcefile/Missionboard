interface PlanFieldsProps {
  day: string
  /** Estimated hours, as typed. */
  estimate: string
  onDayChange: (day: string) => void
  onEstimateChange: (estimate: string) => void
}

/** Optional plan day and estimate for extra missions and operations, so they show on the calendar. */
export const PlanFields = ({ day, estimate, onDayChange, onEstimateChange }: PlanFieldsProps) => (
  <div className='row'>
    <label className='field'>
      <span className='label'>Estimated hours (optional)</span>
      <input
        id='m-estimate'
        type='number'
        min={0.25}
        max={24}
        step={0.25}
        value={estimate}
        onChange={(e) => onEstimateChange(e.target.value)}
        placeholder='No estimate'
      />
    </label>
    <label className='field'>
      <span className='label'>Planned day (optional)</span>
      <input id='m-day' type='date' value={day} onChange={(e) => onDayChange(e.target.value)} />
    </label>
  </div>
)
