interface RewardFieldsProps {
  isOperation: boolean
  currency: string
  value: string
  credits: string | null
  suggested: number
  minutes: number
  onChange: (credits: string | null) => void
}

/** The mission's reward (or an operation's bonus), with the suggested amount. */
export const RewardFields = ({
  isOperation,
  currency,
  value,
  credits,
  suggested,
  minutes,
  onChange,
}: RewardFieldsProps) => {
  const reason = isOperation
    ? " (a quarter of the subtasks' total)"
    : minutes > 0
      ? ' (1 per 2 minutes)'
      : ''

  return (
    <div className='row'>
      <label className='field'>
        <span className='label'>
          {isOperation ? `Completion bonus (${currency})` : `Reward (${currency})`}
        </span>
        <input
          id='m-credits'
          type='number'
          min={0}
          required
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
      <p className='hint field-hint'>
        Suggested: {suggested} {currency}
        {reason}.
        {credits !== null && Number(credits) !== suggested && (
          <>
            {' '}
            <button type='button' className='link' onClick={() => onChange(null)}>
              Use suggestion
            </button>
          </>
        )}
      </p>
    </div>
  )
}
