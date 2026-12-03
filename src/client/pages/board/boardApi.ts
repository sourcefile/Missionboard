import {
  type BoardState,
  type Reward,
  type RewardInput,
  type Skill,
  type Task,
  type TaskInput,
} from '../../../shared/game'
import { type Rank, type RankInput } from '../../../shared/ranks'

const call = async <T>(method: string, url: string, body?: unknown): Promise<T> => {
  const res = await fetch(url, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (res.status === 204) return undefined as T
  const data = await res.json().catch(() => ({}))
  if (!res.ok)
    throw new Error((data as { error?: string }).error ?? `Request failed (${res.status}).`)

  return data as T
}

const getState = () => call<BoardState>('GET', '/api/state')

const addTask = (t: TaskInput) => call<Task>('POST', '/api/tasks', t)

const updateTask = (id: number, t: TaskInput) => call<Task>('PUT', `/api/tasks/${id}`, t)

const completeTask = (id: number) => call<BoardState>('POST', `/api/tasks/${id}/complete`)

const reopenTask = (id: number) => call<BoardState>('POST', `/api/tasks/${id}/reopen`)

const completeSubtask = (id: number, subtaskId: number) =>
  call<BoardState>('POST', `/api/tasks/${id}/subtasks/${subtaskId}/complete`)

const reopenSubtask = (id: number, subtaskId: number) =>
  call<BoardState>('POST', `/api/tasks/${id}/subtasks/${subtaskId}/reopen`)

const deleteTask = (id: number) => call<void>('DELETE', `/api/tasks/${id}`)

const addSkill = (name: string) => call<Skill>('POST', '/api/skills', { name })

const deleteSkill = (id: number) => call<void>('DELETE', `/api/skills/${id}`)

const addReward = (r: RewardInput) => call<Reward>('POST', '/api/rewards', r)

const updateReward = (id: number, r: RewardInput) => call<Reward>('PUT', `/api/rewards/${id}`, r)

const deleteReward = (id: number) => call<void>('DELETE', `/api/rewards/${id}`)

const redeemReward = (id: number) => call<BoardState>('POST', `/api/rewards/${id}/redeem`)

const saveRanks = (ranks: RankInput[]) => call<Rank[]>('PUT', '/api/ranks', ranks)

export {
  addReward,
  addSkill,
  addTask,
  completeSubtask,
  completeTask,
  deleteReward,
  deleteSkill,
  deleteTask,
  getState,
  redeemReward,
  reopenSubtask,
  reopenTask,
  saveRanks,
  updateReward,
  updateTask,
}
