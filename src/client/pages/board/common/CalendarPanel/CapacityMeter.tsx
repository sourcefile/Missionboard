import { type DayPlan } from '../../../../../shared/calendar'
import { fmtDuration } from '../../boardUtils'

interface CapacityMeterProps {
  plan: DayPlan
}

const capacityTone = ({ leftPct, overMinutes }: DayPlan) => {
  if (overMinutes > 0) return 'over'
  if (leftPct <= 25) return 'tight'

  return leftPct === 100 ? 'free' : 'ok'
}

const capacityTitle = ({ leftPct, usedMinutes, overMinutes, unestimatedCount }: DayPlan) => {
  const used = usedMinutes ? `${fmtDuration(usedMinutes)} planned` : 'Nothing planned'
  const room = overMinutes > 0 ? `${fmtDuration(overMinutes)} over` : `${leftPct}% left`
  const unknown = unestimatedCount ? `, ${unestimatedCount} without an estimate` : ''

  return `${used}, ${room} of an 8h day${unknown}`
}

/** Bar and percentage of the working day still free; red once the day is overbooked. */
export const CapacityMeter = ({ plan }: CapacityMeterProps) => {
  const tone = capacityTone(plan)
  const label = plan.overMinutes > 0 ? `+${fmtDuration(plan.overMinutes)}` : `${plan.leftPct}%`

  return (
    <span className={`capacity capacity-${tone}`} title={capacityTitle(plan)}>
      <span className='capacity-bar'>
        <i style={{ width: `${100 - plan.leftPct}%` }} />
      </span>
      <span className='capacity-pct'>
        {label}
        <span className='capacity-word'>{plan.overMinutes > 0 ? ' over' : ' left'}</span>
      </span>
    </span>
  )
}
