import { useState } from 'react'
import { type Skill } from '../../../../../shared/game'
import { type Progress, type Rank, type RankInput } from '../../../../../shared/ranks'
import { type SkinName } from '../../../../constants'
import { RankEditor } from './RankEditor'
import { RankLadder } from './RankLadder'

interface RanksPanelProps {
  /** Sorted, lowest first. */
  ranks: Rank[]
  current: number
  progress: Progress
  skills: Skill[]
  skin: SkinName
  onSave: (ranks: RankInput[]) => Promise<boolean>
}

export const RanksPanel = ({ ranks, current, progress, skills, skin, onSave }: RanksPanelProps) => {
  const [isEditing, setIsEditing] = useState(false)

  const handleSave = async (draft: RankInput[]) => {
    if (await onSave(draft)) setIsEditing(false)
  }

  return (
    <section className='panel' aria-labelledby='ranks-h'>
      <div className='panel-head'>
        <h2 id='ranks-h'>Ranks</h2>
        {!isEditing && (
          <button className='btn-ghost btn-xs' onClick={() => setIsEditing(true)}>
            Edit ranks
          </button>
        )}
      </div>
      {isEditing ? (
        <RankEditor
          ranks={ranks}
          skills={skills}
          onCancel={() => setIsEditing(false)}
          onSave={handleSave}
        />
      ) : (
        <RankLadder
          ranks={ranks}
          current={current}
          progress={progress}
          skills={skills}
          skin={skin}
        />
      )}
    </section>
  )
}
