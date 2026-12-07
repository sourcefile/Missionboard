import { isOperation, operationProgress, type Task } from '../../../../../shared/game'

interface MissionCheckProps {
  task: Task
  onComplete: () => void
  onReopen: () => void
}

/** The square to tick a mission off, or an operation's "2/5" progress until its subtasks are done. */
export const MissionCheck = ({ task, onComplete, onReopen }: MissionCheckProps) => {
  const isOp = isOperation(task.kind)

  if (isOp && !task.done) {
    const prog = operationProgress(task)

    return (
      <span
        className='check op-progress'
        role='img'
        aria-label={`${prog.done} of ${prog.total} subtasks done`}
        title='Finish every subtask to complete it'
      >
        {prog.done}/{prog.total}
      </span>
    )
  }

  const reopenTitle = isOp ? 'Reopen, taking back every subtask payout and the bonus' : 'Reopen'

  return (
    <button
      className='check'
      aria-label={task.done ? `Reopen ${task.title}` : `Complete ${task.title}`}
      title={task.done ? reopenTitle : 'Complete'}
      onClick={task.done ? onReopen : onComplete}
    >
      {task.done ? '✓' : ''}
    </button>
  )
}
