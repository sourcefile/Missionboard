import { type Completion, type Spend } from '../../../../shared/game'
import { type Skin } from '../../../constants'
import { buildLog, fmtDay } from '../boardUtils'

interface CreditLogProps {
  completions: Completion[]
  spends: Spend[]
  skin: Skin
}

export const CreditLog = ({ completions, spends, skin }: CreditLogProps) => {
  const log = buildLog(completions, spends)

  return (
    <section className='panel' aria-labelledby='log-h'>
      <div className='panel-head'>
        <h2 id='log-h'>{skin.log}</h2>
      </div>
      <div className='log'>
        {log.length === 0 && (
          <span className='hint'>
            Earned and spent {skin.currencyName.toLowerCase()} show up here.
          </span>
        )}
        {log.map((e) => (
          <div key={e.key} className='log-row'>
            <span className='log-text'>
              {e.text}
              <span className='hint'> · {fmtDay(new Date(e.at))}</span>
            </span>
            <span className={e.amt >= 0 ? 'plus' : 'minus'}>
              {e.amt >= 0 ? '+' : ''}
              {e.amt}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}
