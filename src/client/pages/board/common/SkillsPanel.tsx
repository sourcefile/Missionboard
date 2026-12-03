import { levelProgress, type Skill } from '../../../../shared/game'
import { type Skin } from '../../../constants'
import { type Confirming } from '../types'
import { InlineAdd } from './InlineAdd'

interface SkillsPanelProps {
  skills: Skill[]
  xp: Map<number, number>
  skin: Skin
  confirming: Confirming
  onConfirm: (key: Confirming) => void
  onAdd: (name: string) => Promise<boolean>
  onRemove: (id: number) => void
}

export const SkillsPanel = ({
  skills,
  xp,
  skin,
  confirming,
  onConfirm,
  onAdd,
  onRemove,
}: SkillsPanelProps) => {
  const sorted = [...skills].sort(
    (a, b) => (xp.get(b.id) ?? 0) - (xp.get(a.id) ?? 0) || a.name.localeCompare(b.name),
  )

  return (
    <section className='panel' aria-labelledby='skills-h'>
      <div className='panel-head'>
        <h2 id='skills-h'>Skills</h2>
      </div>
      <div className='skills'>
        {skills.length === 0 && (
          <div className='empty'>
            <strong>No skills yet</strong>Add one below, then attach XP to missions.
          </div>
        )}
        {sorted.map((s) => {
          const p = levelProgress(xp.get(s.id) ?? 0)

          return (
            <div key={s.id} className='skill'>
              <div className='skill-top'>
                <span className='skill-lv'>
                  {skin.lv}
                  {p.level}
                </span>
                <span className='skill-name'>{s.name}</span>
                <span className='skill-xp'>
                  {p.xp}/{p.next}
                </span>
                {confirming === `s${s.id}` ? (
                  <>
                    <button className='btn-danger btn-xs' onClick={() => onRemove(s.id)}>
                      Remove
                    </button>
                    <button className='btn-ghost btn-xs' onClick={() => onConfirm(null)}>
                      Keep
                    </button>
                  </>
                ) : (
                  <button
                    className='btn-ghost btn-xs'
                    aria-label={`Remove ${s.name}`}
                    onClick={() => onConfirm(`s${s.id}`)}
                  >
                    ×
                  </button>
                )}
              </div>
              <div
                className='bar'
                role='progressbar'
                aria-label={`${s.name} progress to level ${p.level + 1}`}
                aria-valuenow={p.pct}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <i style={{ width: `${p.pct}%` }} />
              </div>
            </div>
          )
        })}
      </div>
      <InlineAdd placeholder='New skill' onAdd={onAdd} />
    </section>
  )
}
