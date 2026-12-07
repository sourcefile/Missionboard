import { type Skin } from '../../../constants'
import { type View } from '../types'

interface ViewSwitchProps {
  view: View
  skin: Skin
  onChange: (view: View) => void
}

/** Phones only (CSS hides it on wider screens): switch between the board and the calendar. */
export const ViewSwitch = ({ view, skin, onChange }: ViewSwitchProps) => (
  <div className='tabs view-switch' role='tablist' aria-label='View'>
    <button role='tab' aria-selected={view === 'board'} onClick={() => onChange('board')}>
      {skin.missions}
    </button>
    <button role='tab' aria-selected={view === 'calendar'} onClick={() => onChange('calendar')}>
      {skin.calendar}
    </button>
  </div>
)
