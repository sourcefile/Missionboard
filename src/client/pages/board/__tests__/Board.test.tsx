// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { Board } from '..'
import type { BoardState, Task } from '../../../../shared/game'
import { DEFAULT_RANKS } from '../../../../shared/ranks'

const base = {
  durationMin: null,
  day: null,
  weekday: null,
  start: null,
  end: null,
  xp: [],
  subtasks: [],
  done: false,
  doneAt: null,
  streak: 0,
  createdAt: '2026-11-26T10:00:00Z',
}
const task = (t: Partial<Task> & Pick<Task, 'id' | 'title' | 'kind' | 'credits'>): Task => ({
  ...base,
  ...t,
})

const state: BoardState = {
  balance: 40,
  weekStart: 1,
  ranks: DEFAULT_RANKS.map((r, i) => ({ ...r, id: i + 1, position: i })),
  skills: [
    { id: 1, name: 'Focus' },
    { id: 2, name: 'Fitness' },
  ],
  skillXp: { 1: 120 },
  rewards: [
    { id: 1, name: '30 min of gaming', cost: 30, minRankId: null },
    { id: 2, name: 'Night out', cost: 200, minRankId: null },
    { id: 3, name: 'Weekend trip', cost: 20, minRankId: 3 },
  ],
  spends: [],
  completions: [],
  tasks: [
    task({
      id: 1,
      title: 'Write report',
      kind: 'duration',
      credits: 25,
      durationMin: 50,
      xp: [{ skillId: 1, amount: 40 }],
    }),
    task({ id: 2, title: 'Tidy desk', kind: 'extra', credits: 10 }),
    task({
      id: 3,
      title: 'Stretch',
      kind: 'daily',
      credits: 5,
      streak: 4,
      xp: [{ skillId: 2, amount: 10 }],
    }),
  ],
}

const serve = () =>
  vi.stubGlobal(
    'fetch',
    vi.fn(
      async () =>
        new Response(JSON.stringify(state), { headers: { 'Content-Type': 'application/json' } }),
    ),
  )

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  localStorage.clear()
})

describe('dashboard', () => {
  it('shows missions, credits and which rewards are affordable', async () => {
    serve()
    render(<Board />)
    expect(await screen.findByText('Write report')).toBeTruthy()
    expect(screen.getByText('Tidy desk')).toBeTruthy()
    expect(screen.getByText('+40 XP')).toBeTruthy()
    const buttons = screen.getAllByRole('button').filter((b) => b.className.includes('btn-buy'))
    expect(buttons.map((b) => [b.textContent, (b as HTMLButtonElement).disabled])).toEqual([
      ['Redeem', false],
      ['−160', true],
      ['Locked', true],
    ])
    expect(screen.getByText('Needs Netrunner')).toBeTruthy()
  })

  it('groups daily missions and shows their streak', async () => {
    serve()
    render(<Board />)
    expect(await screen.findByText('Stretch', { selector: '.m-title' })).toBeTruthy()
    expect(screen.getByText('Daily', { selector: '.group' })).toBeTruthy()
    expect(screen.getByText('Streak 4')).toBeTruthy()
  })

  it('switches between cyberpunk and fantasy and remembers it', async () => {
    serve()
    render(<Board />)
    await screen.findByText('Write report')
    fireEvent.click(screen.getByRole('radio', { name: 'Fantasy' }))
    expect(document.documentElement.dataset.skin).toBe('fantasy')
    expect(screen.getByRole('heading', { level: 2, name: 'Quests' })).toBeTruthy()
    expect(screen.getAllByRole('button', { name: 'Buy' })).toHaveLength(1)
    expect(screen.getByText('Needs Knight')).toBeTruthy()
    expect(localStorage.getItem('mb-skin')).toBe('fantasy')
  })

  it('shows the current rank in the active look and lets you edit the ladder', async () => {
    serve() // 120 XP: overall level 1, so the first rank (Runner needs overall 2)
    render(<Board />)
    await screen.findByText('Write report')
    expect(screen.getByText('Street Kid', { selector: '.hud-rank-name' })).toBeTruthy()
    expect(screen.getByText('Your rank')).toBeTruthy()
    expect(screen.getByText('Overall level 2 (1/2)')).toBeTruthy()
    fireEvent.click(screen.getByRole('radio', { name: 'Fantasy' }))
    expect(screen.getByText('Peasant', { selector: '.hud-rank-name' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Edit ranks' }))
    expect(screen.getAllByRole('group', { name: /Rank \d/ })).toHaveLength(4)
    fireEvent.click(screen.getByRole('button', { name: '+ Add rank' }))
    expect(screen.getAllByRole('group', { name: /Rank \d/ })).toHaveLength(5)
  })

  it('searches missions by title and filters them by skill', async () => {
    serve()
    render(<Board />)
    await screen.findByText('Write report')
    const search = screen.getByRole('searchbox', { name: 'Search missions by title' })
    fireEvent.change(search, { target: { value: 'REP' } })
    expect(screen.getByText('Write report')).toBeTruthy()
    expect(screen.queryByText('Tidy desk')).toBeNull()
    expect(screen.getByText('Showing 1 of 3')).toBeTruthy()
    fireEvent.change(search, { target: { value: '' } })

    const skills = screen.getByRole('group', { name: 'Filter by skill' })
    const fitness = within(skills).getByRole('button', { name: 'Fitness' })
    fireEvent.click(fitness)
    expect(fitness.getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByText('Stretch', { selector: '.m-title' })).toBeTruthy()
    expect(screen.queryByText('Write report')).toBeNull()
    fireEvent.click(within(skills).getByRole('button', { name: 'Focus' }))
    expect(screen.getByText('Write report')).toBeTruthy()
    expect(screen.getByText('Showing 2 of 3')).toBeTruthy()

    fireEvent.change(search, { target: { value: 'nothing like this' } })
    expect(screen.getByText('No missions match')).toBeTruthy()
    fireEvent.click(screen.getAllByRole('button', { name: 'Clear filters' })[0]!)
    expect(screen.getByText('Tidy desk')).toBeTruthy()
    expect((search as HTMLInputElement).value).toBe('')
    expect(fitness.getAttribute('aria-pressed')).toBe('false')
  })

  it('shows planned missions on the calendar with the room left that day', async () => {
    const today = new Date()
    const day = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
    const planned = task({
      id: 5,
      title: 'Plan sprint',
      kind: 'extra',
      credits: 10,
      day,
      durationMin: 120,
    })
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(JSON.stringify({ ...state, tasks: [...state.tasks, planned] }), {
            headers: { 'Content-Type': 'application/json' },
          }),
      ),
    )
    render(<Board />)
    const calendar = await screen.findByRole('region', { name: 'Calendar' })
    expect(within(calendar).getByText('Plan sprint', { selector: '.cal-title' })).toBeTruthy()
    const detail = within(calendar).getByText('Plan sprint', { selector: '.cal-entry-title' })
    expect(detail.closest('.cal-entry')?.textContent).toContain('2h')
    // 2 hours of 8: 75% left. Stretch (daily) has no estimate and is listed apart.
    expect(within(calendar).getByRole('button', { pressed: true }).textContent).toContain('75%')
    const routine = within(calendar).getByText('Stretch', { selector: '.cal-entry-title' })
    expect(routine.closest('.cal-group')?.textContent).toContain('Daily & weekly')

    fireEvent.click(screen.getByRole('tab', { name: 'Calendar' }))
    expect(document.querySelector('.shell')?.getAttribute('data-view')).toBe('calendar')
    fireEvent.click(screen.getByRole('radio', { name: 'Fantasy' }))
    expect(screen.getByRole('region', { name: 'Almanac' })).toBeTruthy()
  })

  it('names an overloaded day in the words of each look', async () => {
    const today = new Date()
    const day = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
    const big = task({
      id: 6,
      title: 'Marathon',
      kind: 'duration',
      credits: 10,
      day,
      durationMin: 540,
    })
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(JSON.stringify({ ...state, tasks: [...state.tasks, big] }), {
            headers: { 'Content-Type': 'application/json' },
          }),
      ),
    )
    render(<Board />)
    const calendar = await screen.findByRole('region', { name: 'Calendar' })
    expect(within(calendar).getByRole('button', { pressed: true }).textContent).toContain(
      'Overload',
    )
    fireEvent.click(screen.getByRole('radio', { name: 'Fantasy' }))
    const almanac = screen.getByRole('region', { name: 'Almanac' })
    expect(within(almanac).getByRole('button', { pressed: true }).textContent).toContain(
      'Overcrowded',
    )
  })

  it("shows an operation's subtasks, named Raid in the fantasy look", async () => {
    const op = task({
      id: 4,
      title: 'Launch website',
      kind: 'operation',
      credits: 50,
      xp: [{ skillId: 2, amount: 30 }],
      subtasks: [
        {
          id: 11,
          title: 'Write copy',
          credits: 20,
          xp: [{ skillId: 1, amount: 15 }],
          done: true,
          doneAt: '2026-11-26T11:00:00Z',
        },
        { id: 12, title: 'Go live', credits: 10, xp: [], done: false, doneAt: null },
      ],
    })
    const fetchMock = vi.fn(
      async (_url: string, _init?: RequestInit) =>
        new Response(JSON.stringify({ ...state, tasks: [...state.tasks, op] }), {
          headers: { 'Content-Type': 'application/json' },
        }),
    )
    vi.stubGlobal('fetch', fetchMock)
    render(<Board />)
    expect(await screen.findByText('Launch website')).toBeTruthy()
    expect(screen.getByText('Operation', { selector: '.tag' })).toBeTruthy()
    expect(screen.getByText('Operations', { selector: '.group' })).toBeTruthy()
    expect(screen.getByRole('img', { name: '1 of 2 subtasks done' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Complete Go live' }))
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/tasks/4/subtasks/12/complete',
      expect.objectContaining({ method: 'POST' }),
    )

    // Search finds subtasks; the skill filter counts subtask XP.
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search missions by title' }), {
      target: { value: 'go live' },
    })
    expect(screen.getByText('Launch website')).toBeTruthy()

    fireEvent.click(screen.getByRole('radio', { name: 'Fantasy' }))
    expect(screen.getByText('Raid', { selector: '.tag' })).toBeTruthy()
    expect(screen.getByRole('tab', { name: 'Raids' })).toBeTruthy()
  })

  it('builds an operation with subtasks in the form', async () => {
    const fetchMock = vi.fn(
      async (_url: string, _init?: RequestInit) =>
        new Response(JSON.stringify(state), { headers: { 'Content-Type': 'application/json' } }),
    )
    vi.stubGlobal('fetch', fetchMock)
    render(<Board />)
    await screen.findByText('Write report')
    fireEvent.click(screen.getByRole('button', { name: '+ New mission' }))
    fireEvent.change(screen.getByPlaceholderText('e.g. Finish quarterly report'), {
      target: { value: 'Launch website' },
    })
    fireEvent.click(screen.getByRole('radio', { name: /Operation/ }))
    fireEvent.change(screen.getByRole('textbox', { name: 'Subtask 1' }), {
      target: { value: 'Write copy' },
    })
    fireEvent.change(screen.getByRole('spinbutton', { name: 'CR for subtask 1' }), {
      target: { value: '30' },
    })
    const subSkills = screen.getByRole('group', { name: 'Skills for subtask 1, up to 3' })
    fireEvent.click(within(subSkills).getByRole('button', { name: 'Focus' }))
    fireEvent.click(within(subSkills).getByRole('button', { name: 'Fitness' }))
    fireEvent.change(screen.getByRole('spinbutton', { name: 'XP for Fitness on subtask 1' }), {
      target: { value: '25' },
    })
    fireEvent.change(screen.getByRole('textbox', { name: 'Subtask 2' }), {
      target: { value: 'Go live' },
    })
    expect(screen.getByText(/Suggested: 10 CR/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Add mission' }))
    await vi.waitFor(() =>
      expect(
        fetchMock.mock.calls.some(([u, i]) => u === '/api/tasks' && i?.method === 'POST'),
      ).toBe(true),
    )
    const [, init] = fetchMock.mock.calls.find(
      ([u, i]) => u === '/api/tasks' && i?.method === 'POST',
    )!
    expect(JSON.parse(String(init!.body))).toMatchObject({
      kind: 'operation',
      credits: 10,
      subtasks: [
        {
          title: 'Write copy',
          credits: 30,
          xp: [
            { skillId: 1, amount: 10 },
            { skillId: 2, amount: 25 },
          ],
        },
        { title: 'Go live', credits: 10, xp: [] },
      ],
    })
  })

  it("explains when the server can't be reached", async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('offline')
      }),
    )
    render(<Board />)
    expect(await screen.findByText(/Can't reach the Mission Board server/)).toBeTruthy()
  })
})

describe('subtask skills', () => {
  it('allow at most three skills per subtask', async () => {
    const many = { ...state, skills: [1, 2, 3, 4].map((id) => ({ id, name: `Skill ${id}` })) }
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(JSON.stringify(many), { headers: { 'Content-Type': 'application/json' } }),
      ),
    )
    render(<Board />)
    await screen.findByText('Write report')
    fireEvent.click(screen.getByRole('button', { name: '+ New mission' }))
    fireEvent.click(screen.getByRole('radio', { name: /Operation/ }))
    const g = screen.getByRole('group', { name: 'Skills for subtask 1, up to 3' })
    for (const n of [1, 2, 3])
      fireEvent.click(within(g).getByRole('button', { name: `Skill ${n}` }))
    expect((within(g).getByRole('button', { name: 'Skill 4' }) as HTMLButtonElement).disabled).toBe(
      true,
    )
    fireEvent.click(within(g).getByRole('button', { name: /Skill 2/ }))
    expect((within(g).getByRole('button', { name: 'Skill 4' }) as HTMLButtonElement).disabled).toBe(
      false,
    )
  })
})
