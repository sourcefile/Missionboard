import { useCallback, useEffect, useState } from 'react'
import { type BoardState } from '../../../../shared/game'
import { type SkinName } from '../../../constants'
import { getState } from '../boardApi'
import { REFRESH_MS, TOAST_MS } from '../boardConstants'
import { celebrationText } from '../boardUtils'
import { type PayoutAction, type RunAction, type Toast } from '../types'

type UseBoardReturn = {
  state: BoardState | null
  loadError: string
  toast: Toast | null
  /** Bumped on every payout, so the credits counter can replay its pulse animation. */
  pulse: number
  run: RunAction
  payout: PayoutAction
}

export const useBoard = (skinName: SkinName): UseBoardReturn => {
  const [state, setState] = useState<BoardState | null>(null)
  const [loadError, setLoadError] = useState('')
  const [toast, setToast] = useState<Toast | null>(null)
  const [pulse, setPulse] = useState(0)
  const [, setTick] = useState(0)
  const refresh = useCallback(
    () =>
      getState().then((s) => {
        setState(s)
        setLoadError('')
      }),
    [],
  )

  useEffect(() => {
    const refreshQuietly = () => {
      refresh().catch(() => {})
    }
    const onInterval = () => {
      // Re-render even if the state didn't change, so time-based labels move on.
      setTick((n) => n + 1)
      refreshQuietly()
    }
    refresh().catch(() =>
      setLoadError("Can't reach the Mission Board server. Check that it's running, then reload."),
    )
    const id = setInterval(onInterval, REFRESH_MS)
    window.addEventListener('focus', refreshQuietly)

    return () => {
      clearInterval(id)
      window.removeEventListener('focus', refreshQuietly)
    }
  }, [refresh])

  useEffect(() => {
    if (!toast) return

    const id = setTimeout(() => setToast(null), TOAST_MS)

    return () => clearTimeout(id)
  }, [toast])

  const run: RunAction = async (fn, ok) => {
    try {
      const out = await fn()
      if (out && typeof out === 'object' && 'balance' in out) setState(out as BoardState)
      else await refresh()
      if (ok) setToast({ text: ok, tone: 'ok' })

      return true
    } catch (e) {
      setToast({ text: (e as Error).message, tone: 'err' })

      return false
    }
  }

  const payout: PayoutAction = async (call, message) => {
    if (!state) return

    try {
      const next = await call()
      setState(next)
      setToast({ text: celebrationText(state, next, skinName, message), tone: 'ok' })
      setPulse((n) => n + 1)
    } catch (e) {
      setToast({ text: (e as Error).message, tone: 'err' })
    }
  }

  return { state, loadError, toast, pulse, run, payout }
}
