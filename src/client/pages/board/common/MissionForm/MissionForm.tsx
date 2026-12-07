import { type Skill, type Task, type TaskInput } from '../../../../../shared/game'
import { type Skin } from '../../../../constants'
import { useMissionForm } from '../../hooks'
import { KindFields } from './KindFields'
import { RewardFields } from './RewardFields'
import { ScheduleFields } from './ScheduleFields'
import { SkillXpFields } from './SkillXpFields'
import { SubtaskFields } from './SubtaskFields'

interface MissionFormProps {
  task: Task | null
  skin: Skin
  skills: Skill[]
  onSave: (t: TaskInput) => Promise<void>
  onCancel: () => void
}

export const MissionForm = ({ task, skin, skills, onSave, onCancel }: MissionFormProps) => {
  const form = useMissionForm(task, onSave)
  const noun = skin.mission

  return (
    <form className='mform' onSubmit={form.handleSubmit}>
      <div className='mform-title'>{task ? `Edit ${noun}` : `New ${noun}`}</div>
      <label className='field'>
        <span className='label'>{noun}</span>
        <input
          id='m-title'
          autoFocus
          required
          maxLength={140}
          value={form.title}
          onChange={(e) => form.setTitle(e.target.value)}
          placeholder='e.g. Finish quarterly report'
        />
      </label>
      <KindFields kind={form.kind} operationName={skin.operation} onChange={form.setKind} />
      <ScheduleFields
        kind={form.kind}
        duration={form.duration}
        day={form.day}
        start={form.start}
        end={form.end}
        estimate={form.estimate}
        weekday={form.weekday}
        onDurationChange={form.setDuration}
        onDayChange={form.setDay}
        onStartChange={form.setStart}
        onEndChange={form.setEnd}
        onEstimateChange={form.setEstimate}
        onWeekdayChange={form.setWeekday}
      />
      {form.isOperation && (
        <SubtaskFields
          subs={form.subs}
          skills={skills}
          currency={skin.currency}
          onChange={form.setSub}
          onAdd={form.addSub}
          onRemove={form.removeSub}
          onToggleSkill={form.toggleSubSkill}
          onXpChange={form.setSubXp}
        />
      )}
      <RewardFields
        isOperation={form.isOperation}
        currency={skin.currency}
        value={form.creditValue}
        credits={form.credits}
        suggested={form.suggested}
        minutes={form.minutes}
        onChange={form.setCredits}
      />
      <SkillXpFields
        isOperation={form.isOperation}
        rows={form.xp}
        skills={skills}
        onChange={form.setXpRow}
      />
      {form.error && (
        <p className='form-error' role='alert'>
          {form.error}
        </p>
      )}
      <div className='mform-actions'>
        <button type='button' className='btn-ghost' onClick={onCancel}>
          Cancel
        </button>
        <button type='submit' className='btn-primary' disabled={form.isBusy}>
          {task ? 'Save changes' : `Add ${noun}`}
        </button>
      </div>
    </form>
  )
}
