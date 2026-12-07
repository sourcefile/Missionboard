import { type Skill } from '../../../../../shared/game'
import { requirementsOf, type Progress, type Rank } from '../../../../../shared/ranks'
import { type SkinName } from '../../../../constants'
import { rankName, skillNameOf } from '../../boardUtils'

interface RankLadderProps {
  /** Sorted, lowest first. */
  ranks: Rank[]
  current: number
  progress: Progress
  skills: Skill[]
  skin: SkinName
}

const rungState = (i: number, current: number) => {
  if (i === current) return 'current'
  if (i < current) return 'earned'

  return i === current + 1 ? 'next' : 'locked'
}

export const RankLadder = ({ ranks, current, progress, skills, skin }: RankLadderProps) => {
  const otherSkin = skin === 'fantasy' ? 'cyberpunk' : 'fantasy'

  return (
    <ol className='ladder'>
      {[...ranks].reverse().map((r) => {
        const i = ranks.indexOf(r)
        const reqs = requirementsOf(r, progress, (id) => skillNameOf(skills, id))
        const state = rungState(i, current)

        return (
          <li key={r.id} className={`rung rung-${state}`}>
            <div className='rung-head'>
              <span className='rung-no'>{i + 1}</span>
              <span className='rung-name'>{rankName(r, skin)}</span>
              <span
                className='rung-alt'
                title={skin === 'fantasy' ? 'Cyberpunk name' : 'Fantasy name'}
              >
                {rankName(r, otherSkin)}
              </span>
              {state === 'current' && <span className='rung-badge'>Your rank</span>}
              {state === 'next' && <span className='rung-badge rung-badge-next'>Next</span>}
            </div>
            <div className='reqs'>
              {reqs.length === 0 && <span className='req req-met'>No requirements</span>}
              {reqs.map((q) => (
                <span key={q.label} className={`req ${q.met ? 'req-met' : ''}`}>
                  {q.met ? '✓ ' : ''}
                  {q.label}
                  {!q.met && state === 'next' ? ` (${q.have}/${q.need})` : ''}
                </span>
              ))}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
