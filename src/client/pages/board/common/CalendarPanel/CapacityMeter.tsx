import { WORKDAY_MINUTES, type DayPlan } from '../../../../../shared/calendar'
import { type Skin } from '../../../../constants'
import { fmtDuration } from '../../boardUtils'

interface CapacityMeterProps {
  plan: DayPlan
  skin: Skin
}

const share = (minutes: number) => Math.min(100, (minutes / WORKDAY_MINUTES) * 100)

const capacityLabel = ({ status, leftPct }: DayPlan, skin: Skin) => {
  if (status === 'full') return skin.capacityFull
  if (status === 'overflow') return skin.capacityOverflow

  return `${leftPct}%`
}

const capacityTitle = (plan: DayPlan) => {
  const parts = [
    `${fmtDuration(plan.plannedMinutes)} planned`,
    `${fmtDuration(plan.routineMinutes)} daily & weekly`,
  ]
  if (plan.status === 'full') parts.push('planned missions alone go past 8h')
  else if (plan.status === 'overflow') parts.push('may overflow with daily & weekly missions')
  else parts.push(`${plan.leftPct}% of 8h left`)
  if (plan.unestimatedCount) parts.push(`${plan.unestimatedCount} without an estimate`)

  return parts.join(', ')
}

/**
 * Bar of the 8-hour day: planned missions solid, daily and weekly ones striped.
 * Red when planned missions alone don't fit, orange when they only overflow with the routines.
 */
export const CapacityMeter = ({ plan, skin }: CapacityMeterProps) => {
  const plannedPct = share(plan.plannedMinutes)
  const routinePct = Math.min(100 - plannedPct, share(plan.routineMinutes))
  const hasRoom = plan.status === 'free' || plan.status === 'ok'

  return (
    <span className={`capacity capacity-${plan.status}`} title={capacityTitle(plan)}>
      <span className='capacity-bar'>
        <i className='capacity-planned' style={{ width: `${plannedPct}%` }} />
        <i className='capacity-routine' style={{ width: `${routinePct}%` }} />
      </span>
      <span className='capacity-pct'>
        {capacityLabel(plan, skin)}
        {hasRoom && <span className='capacity-word'> left</span>}
      </span>
    </span>
  )
}
