import { type Subtask, type Task } from '../../../../../shared/game'
import { type Skin } from '../../../../constants'
import { XpChips } from '../XpChips'

interface SubtaskListProps {
  task: Task
  skin: Skin
  skillName: (id: number) => string
  onComplete: (subtask: Subtask) => void
  onReopen: (subtask: Subtask) => void
}

export const SubtaskList = ({ task, skin, skillName, onComplete, onReopen }: SubtaskListProps) => (
  <ol className='subtasks' aria-label={`${task.title} subtasks`}>
    {task.subtasks.map((s) => (
      <li key={s.id} className={`subtask ${s.done ? 'is-done' : ''}`}>
        <button
          className='sub-check'
          aria-label={s.done ? `Reopen ${s.title}` : `Complete ${s.title}`}
          title={s.done ? 'Reopen' : 'Complete'}
          onClick={() => (s.done ? onReopen(s) : onComplete(s))}
        >
          {s.done ? '✓' : ''}
        </button>
        <span className='sub-title'>{s.title}</span>
        <span className='sub-rewards'>
          <XpChips grants={s.xp} skillName={skillName} />
          <span className='sub-credits'>
            <span className='cr'>{skin.currency}</span>+{s.credits}
          </span>
        </span>
      </li>
    ))}
  </ol>
)
