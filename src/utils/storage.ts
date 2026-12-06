import type { Task } from '../types/task'

const STORAGE_KEY = 'smart-task-manager-tasks'

function isValidTask(value: unknown): value is Task {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const candidate = value as Record<string, unknown>

  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.completed === 'boolean' &&
    typeof candidate.createdAt === 'number' &&
    Number.isFinite(candidate.createdAt)
  )
}

/**
 * Loads and validates persisted tasks from localStorage.
 * Returns an empty array when data is missing, malformed, or inaccessible.
 */
export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) {
      return []
    }

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed) || !parsed.every(isValidTask)) {
      return []
    }

    return parsed
  } catch {
    return []
  }
}

/**
 * Serializes and persists the given tasks to localStorage.
 * Fails silently if storage is unavailable or quota is exceeded.
 */
export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  } catch {
    // Ignore storage errors (e.g., private browsing restrictions or quota exceeded).
  }
}
