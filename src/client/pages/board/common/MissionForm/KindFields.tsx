import { type TaskKind } from '../../../../../shared/game'
import { KINDS } from '../../boardConstants'

interface KindFieldsProps {
  kind: TaskKind
  operationName: string
  onChange: (kind: TaskKind) => void
}

export const KindFields = ({ kind, operationName, onChange }: KindFieldsProps) => (
  <fieldset className='kinds'>
    <legend className='label'>Type</legend>
    {KINDS.map(({ kind: k, label, hint }) => (
      <label key={k} className={`kind ${kind === k ? 'on' : ''}`}>
        <input
          type='radio'
          name='kind'
          value={k}
          checked={kind === k}
          onChange={() => onChange(k)}
        />
        <span className='kind-label'>{label ?? operationName}</span>
        <span className='kind-sub'>{hint}</span>
      </label>
    ))}
  </fieldset>
)
