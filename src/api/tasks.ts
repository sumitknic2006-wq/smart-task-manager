import type { Task, TaskFilter } from '../types/task'

const TASKS_ENDPOINT = '/api/tasks'
const SERVER_UNAVAILABLE_MESSAGE =
  'Unable to reach the task server. Please check that the server is running.'
const GATEWAY_ERROR_STATUSES = new Set([502, 503, 504])

export interface UpdateTaskInput {
  title?: string
  completed?: boolean
}

export class TaskApiError extends Error {
  readonly status?: number

  constructor(message: string, status?: number) {
    super(message)
    this.name = 'TaskApiError'
    this.status = status
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isValidTask(value: unknown): value is Task {
  if (!isRecord(value)) {
    return false
  }

  return (
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.completed === 'boolean' &&
    typeof value.createdAt === 'number' &&
    Number.isFinite(value.createdAt)
  )
}

async function parseJsonSafe(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) {
    return null
  }

  try {
    return JSON.parse(text) as unknown
  } catch {
    throw new TaskApiError(
      `Invalid JSON response from server (HTTP ${response.status})`,
      response.status,
    )
  }
}

function getHttpErrorMessage(status: number, data?: unknown): string {
  if (isRecord(data) && typeof data.error === 'string' && data.error.trim()) {
    return data.error
  }

  if (GATEWAY_ERROR_STATUSES.has(status)) {
    return SERVER_UNAVAILABLE_MESSAGE
  }

  return `Request failed with status ${status}`
}

async function requestJson(url: string, init?: RequestInit): Promise<unknown> {
  let response: Response
  try {
    response = await fetch(url, {
      ...init,
      headers: {
        ...(init?.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...init?.headers,
      },
    })
  } catch {
    throw new TaskApiError(SERVER_UNAVAILABLE_MESSAGE)
  }

  let data: unknown
  try {
    data = await parseJsonSafe(response)
  } catch (error) {
    if (!response.ok) {
      throw new TaskApiError(
        getHttpErrorMessage(response.status),
        response.status,
      )
    }
    throw error
  }

  if (!response.ok) {
    throw new TaskApiError(
      getHttpErrorMessage(response.status, data),
      response.status,
    )
  }

  return data
}

/**
 * Fetches tasks from the backend, optionally filtered by completion status.
 */
export async function getTasks(status?: TaskFilter): Promise<Task[]> {
  const url = status
    ? `${TASKS_ENDPOINT}?status=${encodeURIComponent(status)}`
    : TASKS_ENDPOINT

  const data = await requestJson(url)
  if (
    !isRecord(data) ||
    !Array.isArray(data.tasks) ||
    !data.tasks.every(isValidTask)
  ) {
    throw new TaskApiError('Malformed task list returned by server')
  }

  return data.tasks
}

/**
 * Creates a new task on the backend and returns the saved task.
 */
export async function createTask(title: string): Promise<Task> {
  const data = await requestJson(TASKS_ENDPOINT, {
    method: 'POST',
    body: JSON.stringify({ title }),
  })

  if (!isRecord(data) || !isValidTask(data.task)) {
    throw new TaskApiError('Malformed task payload returned by server')
  }

  return data.task
}

/**
 * Updates an existing task's title and/or completion status.
 */
export async function updateTask(
  id: string,
  updates: UpdateTaskInput,
): Promise<Task> {
  const data = await requestJson(
    `${TASKS_ENDPOINT}/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(updates),
    },
  )

  if (!isRecord(data) || !isValidTask(data.task)) {
    throw new TaskApiError('Malformed task payload returned by server')
  }

  return data.task
}

/**
 * Deletes a single task by ID and returns the deleted task ID.
 */
export async function deleteTask(id: string): Promise<string> {
  const data = await requestJson(
    `${TASKS_ENDPOINT}/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
    },
  )

  if (!isRecord(data) || typeof data.deletedId !== 'string') {
    throw new TaskApiError('Malformed delete response returned by server')
  }

  return data.deletedId
}

/**
 * Deletes all completed tasks and returns the count of removed tasks.
 */
export async function clearCompletedTasks(): Promise<number> {
  const data = await requestJson(`${TASKS_ENDPOINT}/completed`, {
    method: 'DELETE',
  })

  if (
    !isRecord(data) ||
    typeof data.deletedCount !== 'number' ||
    !Number.isInteger(data.deletedCount)
  ) {
    throw new TaskApiError(
      'Malformed clear-completed response returned by server',
    )
  }

  return data.deletedCount
}
