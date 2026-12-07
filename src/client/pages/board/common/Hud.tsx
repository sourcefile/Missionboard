import { SKIN_NAMES, SKINS, type Skin, type SkinName } from '../../../constants'
import { rankName, type BoardSummary } from '../boardUtils'

interface HudProps {
  skin: Skin
  skinName: SkinName
  summary: BoardSummary
  balance: number
  pulse: number
  onSkinChange: (name: SkinName) => void
}

export const Hud = ({ skin, skinName, summary, balance, pulse, onSkinChange }: HudProps) => {
  const { ladder, rank, currentRank, operator, openCount, overdueCount, doneThisWeek } = summary
  const nextRank = rank.next !== null ? ladder[rank.next] : undefined

  return (
    <header className='hud'>
      <div className='brand'>
        <div className='brand-kicker'>{skin.kicker}</div>
        <h1 className='glitch' data-text={skin.title}>
          {skin.title}
        </h1>
        <div className='skin-switch' role='radiogroup' aria-label='Look and feel'>
          {SKIN_NAMES.map((k) => (
            <button
              key={k}
              role='radio'
              aria-checked={skinName === k}
              onClick={() => onSkinChange(k)}
            >
              {SKINS[k].label}
            </button>
          ))}
        </div>
      </div>
      <div className='hud-stats'>
        <div className='hud-stat hud-rank'>
          <span className='hud-label'>
            Rank{nextRank ? ` · next: ${rankName(nextRank, skinName)}` : ''}
          </span>
          <span className='hud-value hud-rank-name'>
            {currentRank ? rankName(currentRank, skinName) : 'Unranked'}
          </span>
        </div>
        <div key={pulse} className={`hud-stat hud-credits ${pulse ? 'pulse' : ''}`}>
          <span className='hud-label'>{skin.currencyName}</span>
          <span className='hud-value'>
            {balance}
            <small className='unit'> {skin.currency}</small>
          </span>
        </div>
        <div className='hud-stat'>
          <span className='hud-label'>{skin.level}</span>
          <span className='hud-value'>{operator.level}</span>
          <span className='hud-bar'>
            <i style={{ width: `${operator.pct}%` }} />
          </span>
        </div>
        <div className='hud-stat'>
          <span className='hud-label'>Active</span>
          <span className='hud-value'>
            {openCount}
            {overdueCount > 0 && <small className='warn'> {overdueCount} late</small>}
          </span>
        </div>
        <div className='hud-stat'>
          <span className='hud-label'>Done · 7d</span>
          <span className='hud-value'>{doneThisWeek}</span>
        </div>
      </div>
    </header>
  )
}
