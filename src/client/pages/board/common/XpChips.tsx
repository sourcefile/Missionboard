import { type XpGrant } from '../../../../shared/game'

interface XpChipsProps {
  grants: XpGrant[]
  skillName: (id: number) => string
}

export const XpChips = ({ grants, skillName }: XpChipsProps) => (
  <>
    {grants.map((g) => (
      <span key={g.skillId} className='xp-chip'>
        +{g.amount} XP <b>{skillName(g.skillId)}</b>
      </span>
    ))}
  </>
)
