import { useState } from 'react'
import {
  addReward,
  addSkill,
  deleteReward,
  deleteSkill,
  redeemReward,
  saveRanks,
  updateReward,
} from './boardApi'
import { summarize } from './boardUtils'
import {
  CalendarPanel,
  CreditLog,
  Hud,
  MissionsPanel,
  RanksPanel,
  ShopPanel,
  SkillsPanel,
  ViewSwitch,
} from './common'
import { useBoard, useSkin } from './hooks'
import { type Confirming, type View } from './types'

export const Board = () => {
  const { skin, skinName, setSkinName } = useSkin()
  const { state, loadError, toast, pulse, run, payout } = useBoard(skinName)
  const [confirming, setConfirming] = useState<Confirming>(null)
  const [view, setView] = useState<View>('board')

  const handleRemoveSkill = (id: number) => {
    setConfirming(null)
    run(() => deleteSkill(id), 'Skill removed')
  }

  if (!state) {
    return (
      <div className='shell'>
        <div className='boot'>{loadError || skin.boot}</div>
      </div>
    )
  }

  const summary = summarize(state)

  return (
    <div className='shell' data-view={view}>
      <Hud
        skin={skin}
        skinName={skinName}
        summary={summary}
        balance={state.balance}
        pulse={pulse}
        onSkinChange={setSkinName}
      />
      <ViewSwitch view={view} skin={skin} onChange={setView} />
      <CalendarPanel tasks={state.tasks} weekStart={state.weekStart} skin={skin} />
      <main className='grid'>
        <MissionsPanel
          state={state}
          skin={skin}
          confirming={confirming}
          onConfirm={setConfirming}
          run={run}
          payout={payout}
        />
        <aside className='side'>
          <RanksPanel
            ranks={summary.ladder}
            current={summary.rank.current}
            progress={summary.progress}
            skills={state.skills}
            skin={skinName}
            onSave={(r) => run(() => saveRanks(r), 'Ranks saved')}
          />
          <SkillsPanel
            skills={state.skills}
            xp={summary.xp}
            skin={skin}
            confirming={confirming}
            onConfirm={setConfirming}
            onAdd={(name) => run(() => addSkill(name), 'Skill added')}
            onRemove={handleRemoveSkill}
          />
          <ShopPanel
            rewards={state.rewards}
            ranks={summary.ladder}
            currentRank={summary.rank.current}
            balance={state.balance}
            skin={skin}
            onAdd={(r) => run(() => addReward(r), 'Activity added')}
            onUpdate={(id, r) => run(() => updateReward(id, r), 'Activity updated')}
            onRemove={(id) => run(() => deleteReward(id), 'Activity removed')}
            onRedeem={(r) => run(() => redeemReward(r.id), `Enjoy: ${r.name}`)}
          />
          <CreditLog completions={state.completions} spends={state.spends} skin={skin} />
        </aside>
      </main>
      {toast && (
        <div className={`toast toast-${toast.tone}`} role='status'>
          {toast.text}
        </div>
      )}
    </div>
  )
}
