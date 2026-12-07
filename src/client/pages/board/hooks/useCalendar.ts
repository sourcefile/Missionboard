import { useState } from 'react'
import { monthWeeks, planDay, startOfDay, type DayPlan } from '../../../../shared/calendar'
import { type Task } from '../../../../shared/game'
import { type CalendarCell } from '../types'

type UseCalendarReturn = {
  monthLabel: string
  /** Short weekday names in the order the weeks start. */
  weekdays: string[]
  weeks: CalendarCell[][]
  selectedDate: Date
  selected: DayPlan
  selectDay: (date: Date) => void
  showPrevMonth: () => void
  showNextMonth: () => void
  showToday: () => void
}

const monthFormat = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' })

const weekdayFormat = new Intl.DateTimeFormat(undefined, { weekday: 'short' })

const firstOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1)

const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString()

export const useCalendar = (tasks: Task[], weekStart: number): UseCalendarReturn => {
  const [month, setMonth] = useState(() => firstOfMonth(new Date()))
  const [selectedDate, setSelectedDate] = useState(() => startOfDay(new Date()))
  const now = new Date()
  const weeks = monthWeeks(month.getFullYear(), month.getMonth(), weekStart).map((week) =>
    week.map((date): CalendarCell => ({
      date,
      plan: planDay(tasks, date, now),
      isToday: sameDay(date, now),
      isInMonth: date.getMonth() === month.getMonth(),
      isSelected: sameDay(date, selectedDate),
    })),
  )

  const selectDay = (date: Date) => {
    setSelectedDate(date)
    setMonth(firstOfMonth(date))
  }

  const showMonth = (offset: number) =>
    setMonth(new Date(month.getFullYear(), month.getMonth() + offset, 1))

  const showToday = () => selectDay(startOfDay(new Date()))

  return {
    monthLabel: monthFormat.format(month),
    weekdays: weeks[0]!.map((c) => weekdayFormat.format(c.date)),
    weeks,
    selectedDate,
    selected: planDay(tasks, selectedDate, now),
    selectDay,
    showPrevMonth: () => showMonth(-1),
    showNextMonth: () => showMonth(1),
    showToday,
  }
}
