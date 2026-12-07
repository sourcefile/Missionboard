import { type Task } from '../../../../../shared/game'
import { type Skin } from '../../../../constants'
import { useCalendar } from '../../hooks'
import { CalendarDay } from './CalendarDay'
import { DayDetail } from './DayDetail'

interface CalendarPanelProps {
  tasks: Task[]
  weekStart: number
  skin: Skin
}

/** Month calendar: what is planned on each day and how much of an 8-hour working day is left. */
export const CalendarPanel = ({ tasks, weekStart, skin }: CalendarPanelProps) => {
  const cal = useCalendar(tasks, weekStart)

  return (
    <section className='panel panel-calendar' aria-labelledby='calendar-h'>
      <div className='panel-head'>
        <h2 id='calendar-h'>{skin.calendar}</h2>
        <div className='cal-nav'>
          <button
            type='button'
            className='btn-ghost btn-xs'
            aria-label='Previous month'
            onClick={cal.showPrevMonth}
          >
            ‹
          </button>
          <span className='cal-month'>{cal.monthLabel}</span>
          <button
            type='button'
            className='btn-ghost btn-xs'
            aria-label='Next month'
            onClick={cal.showNextMonth}
          >
            ›
          </button>
          <button type='button' className='btn-ghost btn-xs' onClick={cal.showToday}>
            Today
          </button>
        </div>
      </div>
      <div className='cal-body'>
        <div className='cal-grid'>
          {cal.weekdays.map((w) => (
            <span key={w} className='cal-weekday'>
              {w}
            </span>
          ))}
          {cal.weeks.flat().map((cell) => (
            <CalendarDay key={cell.plan.day} cell={cell} skin={skin} onSelect={cal.selectDay} />
          ))}
        </div>
        <DayDetail date={cal.selectedDate} plan={cal.selected} skin={skin} />
      </div>
    </section>
  )
}
