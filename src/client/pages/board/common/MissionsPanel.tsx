import { useState } from 'react'
import {
  isOperation,
  type BoardState,
  type Subtask,
  type Task,
  type TaskInput,
} from '../../../../shared/game'
import { type Skin } from '../../../constants'
import {
  addTask,
  completeSubtask,
  completeTask,
  deleteTask,
  reopenSubtask,
  reopenTask,
  updateTask,
} from '../boardApi'
import { capitalize, skillNameOf } from '../boardUtils'
import { useMissionFilters } from '../hooks'
import { type Confirming, type Editing, type PayoutAction, type RunAction } from '../types'
import { Finder } from './Finder'
import { MissionCard } from './MissionCard'
import { MissionForm } from './MissionForm'
import { MissionList } from './MissionList'
import { MissionTabs } from './MissionTabs'

interface MissionsPanelProps {
  state: BoardState
  skin: Skin
  confirming: Confirming
  onConfirm: (key: Confirming) => void
  run: RunAction
  payout: PayoutAction
}

export const MissionsPanel = ({
  state,
  skin,
  confirming,
  onConfirm,
  run,
  payout,
}: MissionsPanelProps) => {
  const [editing, setEditing] = useState<Editing>(null)
  const finder = useMissionFilters(state)
  const skillName = (id: number) => skillNameOf(state.skills, id)

  const handleComplete = (m: Task) =>
    payout(
      () => completeTask(m.id),
      () => skin.completed(m.credits),
    )

  const handleReopen = (m: Task) =>
    run(
      () => reopenTask(m.id),
      `${isOperation(m.kind) ? skin.operation : capitalize(skin.mission)} reopened`,
    )

  const handleCompleteSubtask = (m: Task, s: Subtask) =>
    payout(
      () => completeSubtask(m.id, s.id),
      (next) =>
        next.tasks.find((x) => x.id === m.id)?.done
          ? skin.operationDone(m.credits)
          : skin.subtaskDone(s.credits),
    )

  const handleReopenSubtask = (m: Task, s: Subtask) =>
    run(() => reopenSubtask(m.id, s.id), 'Subtask reopened')

  const handleDelete = (m: Task) => {
    onConfirm(null)
    run(() => deleteTask(m.id), 'Deleted. Earned rewards stay in your log.')
  }

  const handleSave = async (input: TaskInput) => {
    const task = editing === 'new' ? null : editing
    const ok = await run(
      () => (task ? updateTask(task.id, input) : addTask(input)),
      task ? 'Changes saved' : `${capitalize(skin.mission)} added`,
    )
    if (ok) setEditing(null)
  }

  const renderCard = (m: Task) => (
    <MissionCard
      key={m.id}
      task={m}
      skin={skin}
      weekStart={state.weekStart}
      isConfirming={confirming === `t${m.id}`}
      skillName={skillName}
      onComplete={handleComplete}
      onReopen={handleReopen}
      onCompleteSubtask={handleCompleteSubtask}
      onReopenSubtask={handleReopenSubtask}
      onEdit={setEditing}
      onAskDelete={(task) => onConfirm(`t${task.id}`)}
      onKeep={() => onConfirm(null)}
      onDelete={handleDelete}
    />
  )

  return (
    <section className='panel panel-missions' aria-labelledby='missions-h'>
      <div className='panel-head'>
        <h2 id='missions-h'>{skin.missions}</h2>
        <div className='head-actions'>
          <MissionTabs
            filter={finder.filter}
            operationsLabel={skin.operations}
            onChange={finder.setFilter}
          />
          <button className='btn-primary' onClick={() => setEditing('new')}>
            {skin.newMission}
          </button>
        </div>
      </div>
      <Finder
        skin={skin}
        skills={state.skills}
        query={finder.query}
        picked={finder.picked}
        isNarrowing={finder.isNarrowing}
        shownCount={finder.list.length}
        tabCount={finder.tabCount}
        onQueryChange={finder.setQuery}
        onToggleSkill={finder.toggleSkill}
        onClear={finder.clearFinder}
      />
      {editing && (
        <MissionForm
          task={editing === 'new' ? null : editing}
          skin={skin}
          skills={state.skills}
          onCancel={() => setEditing(null)}
          onSave={handleSave}
        />
      )}
      <div className='missions'>
        <MissionList
          list={finder.list}
          filter={finder.filter}
          skin={skin}
          query={finder.query}
          needle={finder.needle}
          pickedNames={finder.picked.map(skillName)}
          isNarrowing={finder.isNarrowing}
          tabCount={finder.tabCount}
          renderCard={renderCard}
          onClearFilters={finder.clearFinder}
        />
      </div>
    </section>
  )
}
