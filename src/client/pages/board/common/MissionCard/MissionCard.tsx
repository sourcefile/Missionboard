import {
  isOperation,
  isRecurring,
  timingState,
  type Subtask,
  type Task,
} from '../../../../../shared/game'
import { type Skin } from '../../../../constants'
import { TAGS, TIMING_LABELS } from '../../boardConstants'
import { resetLabel, whenLabel } from '../../boardUtils'
import { XpChips } from '../XpChips'
import { MissionActions } from './MissionActions'
import { MissionCheck } from './MissionCheck'
import { SubtaskList } from './SubtaskList'

interface MissionCardProps {
  task: Task
  skin: Skin
  weekStart: number
  isConfirming: boolean
  skillName: (id: number) => string
  onComplete: (task: Task) => void
  onReopen: (task: Task) => void
  onCompleteSubtask: (task: Task, subtask: Subtask) => void
  onReopenSubtask: (task: Task, subtask: Subtask) => void
  onEdit: (task: Task) => void
  onAskDelete: (task: Task) => void
  onKeep: () => void
  onDelete: (task: Task) => void
}

export const MissionCard = ({
  task: m,
  skin,
  weekStart,
  isConfirming,
  skillName,
  onComplete,
  onReopen,
  onCompleteSubtask,
  onReopenSubtask,
  onEdit,
  onAskDelete,
  onKeep,
  onDelete,
}: MissionCardProps) => {
  const ts = timingState(m)
  const tag = TAGS[m.kind]
  const isRec = isRecurring(m.kind)
  const isOp = isOperation(m.kind)
  const className = `mission ${m.done ? 'is-done' : ''} state-${ts} ${isRec ? 'is-recurring' : ''} ${isOp ? 'is-operation' : ''}`

  return (
    <article className={className}>
      <MissionCheck task={m} onComplete={() => onComplete(m)} onReopen={() => onReopen(m)} />
      <div className='m-body'>
        <div className='m-title'>{m.title}</div>
        <div className='m-meta'>
          <span className={`tag ${tag.className}`}>{tag.label ?? skin.operation}</span>
          <span className='when'>{whenLabel(m)}</span>
          {ts !== 'none' && <span className={`status status-${ts}`}>{TIMING_LABELS[ts]}</span>}
          {isRec && m.done && (
            <span className='status status-reset'>{resetLabel(m, weekStart)}</span>
          )}
          {m.streak > 1 && (
            <span
              className='streak'
              title={`${m.streak} ${m.kind === 'daily' ? 'days' : 'weeks'} in a row`}
            >
              Streak {m.streak}
            </span>
          )}
        </div>
        {isOp && (
          <SubtaskList
            task={m}
            skin={skin}
            skillName={skillName}
            onComplete={(s) => onCompleteSubtask(m, s)}
            onReopen={(s) => onReopenSubtask(m, s)}
          />
        )}
        {m.xp.length > 0 && (
          <div className='m-xp'>
            {isOp && <span className='bonus-label'>Bonus</span>}
            <XpChips grants={m.xp} skillName={skillName} />
          </div>
        )}
      </div>
      <div className='m-side'>
        <div className='m-credits' title={isOp ? 'Bonus when every subtask is done' : undefined}>
          <span className='cr'>{isOp ? `bonus ${skin.currency}` : skin.currency}</span>+{m.credits}
        </div>
        <MissionActions
          isConfirming={isConfirming}
          canEdit={!m.done || isRec}
          onEdit={() => onEdit(m)}
          onAskDelete={() => onAskDelete(m)}
          onKeep={onKeep}
          onDelete={() => onDelete(m)}
        />
      </div>
    </article>
  )
}
