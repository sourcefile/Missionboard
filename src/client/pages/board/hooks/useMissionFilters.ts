import { useEffect, useState } from 'react'
import { taskSkillIds, type BoardState, type Task } from '../../../../shared/game'
import { matchesSearch, matchesTab, readFilter, saveFilter, sortTasks } from '../boardUtils'
import { type Filter } from '../types'

type UseMissionFiltersReturn = {
  filter: Filter
  setFilter: (filter: Filter) => void
  query: string
  setQuery: (query: string) => void
  /** Picked skill ids that still exist. */
  picked: number[]
  toggleSkill: (id: number) => void
  clearFinder: () => void
  /** The trimmed, lower-cased search text. */
  needle: string
  /** True while the search or skill filter hides anything. */
  isNarrowing: boolean
  /** Missions in the open tab before search and skill filter. */
  tabCount: number
  /** Missions to show, sorted. */
  list: Task[]
}

export const useMissionFilters = (state: BoardState): UseMissionFiltersReturn => {
  const [filter, setFilter] = useState<Filter>(readFilter)
  const [query, setQuery] = useState('')
  const [skillFilter, setSkillFilter] = useState<number[]>([])
  const inTab = state.tasks.filter((t) => matchesTab(t, filter))
  const picked = skillFilter.filter((id) => state.skills.some((s) => s.id === id))
  const needle = query.trim().toLowerCase()
  const bySearch = needle ? inTab.filter((t) => matchesSearch(t, needle)) : inTab
  const bySkill = picked.length
    ? bySearch.filter((t) => taskSkillIds(t).some((id) => picked.includes(id)))
    : bySearch

  useEffect(() => {
    saveFilter(filter)
  }, [filter])

  const clearFinder = () => {
    setQuery('')
    setSkillFilter([])
  }

  const toggleSkill = (id: number) =>
    setSkillFilter((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]))

  return {
    filter,
    setFilter,
    query,
    setQuery,
    picked,
    toggleSkill,
    clearFinder,
    needle,
    isNarrowing: needle !== '' || picked.length > 0,
    tabCount: inTab.length,
    list: sortTasks(bySkill, filter),
  }
}
