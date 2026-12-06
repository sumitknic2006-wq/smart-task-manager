import { useCallback, useEffect, useRef, useState } from 'react'
import {
  clearCompletedTasks,
  createTask,
  deleteTask as deleteTaskRequest,
  getTasks,
  updateTask,
} from '../api/tasks'
import type { Task } from '../types/task'

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message
  }

  return fallback
}

/**
 * Manages task list state via the backend REST API with loading, error,
 * and duplicate-submission guards.
 */
export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isClearingCompleted, setIsClearingCompleted] = useState(false)
  const [busyTaskIds, setBusyTaskIds] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [canRetry, setCanRetry] = useState(false)

  const tasksRef = useRef<Task[]>(tasks)
  const isLoadingRef = useRef(true)
  const activeLoadIdRef = useRef(0)
  const mutationVersionRef = useRef(0)
  const isSubmittingRef = useRef(false)
  const isClearingRef = useRef(false)
  const busyIdsRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    tasksRef.current = tasks
  }, [tasks])

  const isTaskLocked = (id: string): boolean =>
    isClearingRef.current || busyIdsRef.current.has(id)

  const markTaskBusy = (id: string, busy: boolean): void => {
    if (busy) {
      busyIdsRef.current.add(id)
    } else {
      busyIdsRef.current.delete(id)
    }
    setBusyTaskIds(Array.from(busyIdsRef.current))
  }

  const resetError = useCallback((): void => {
    setError(null)
    setCanRetry(false)
  }, [])

  const setMutationError = (err: unknown, fallback: string): void => {
    setError(getErrorMessage(err, fallback))
    setCanRetry(false)
  }

  const handleLoadSuccess = (
    requestId: number,
    startMutationVersion: number,
    loaded: Task[],
  ): void => {
    if (requestId !== activeLoadIdRef.current) {
      return
    }

    if (mutationVersionRef.current === startMutationVersion) {
      setTasks(loaded)
      setError(null)
      setCanRetry(false)
    }
  }

  const handleLoadError = (requestId: number, err: unknown): void => {
    if (requestId !== activeLoadIdRef.current) {
      return
    }

    setError(getErrorMessage(err, 'Failed to load tasks from the server.'))
    setCanRetry(true)
  }

  const handleLoadFinally = (requestId: number): void => {
    if (requestId === activeLoadIdRef.current) {
      isLoadingRef.current = false
      setIsLoading(false)
    }
  }

  useEffect(() => {
    let cancelled = false
    const requestId = ++activeLoadIdRef.current
    const startMutationVersion = mutationVersionRef.current
    isLoadingRef.current = true

    getTasks()
      .then((loaded) => {
        if (!cancelled) {
          handleLoadSuccess(requestId, startMutationVersion, loaded)
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          handleLoadError(requestId, err)
        }
      })
      .finally(() => {
        if (!cancelled) {
          handleLoadFinally(requestId)
        }
      })

    return () => {
      cancelled = true
      isLoadingRef.current = false
    }
  }, [])

  const retryLoad = useCallback(async (): Promise<void> => {
    if (isLoadingRef.current) {
      return
    }

    isLoadingRef.current = true
    const requestId = ++activeLoadIdRef.current
    const startMutationVersion = mutationVersionRef.current
    setIsLoading(true)
    resetError()

    try {
      const loaded = await getTasks()
      handleLoadSuccess(requestId, startMutationVersion, loaded)
    } catch (err) {
      handleLoadError(requestId, err)
    } finally {
      handleLoadFinally(requestId)
    }
  }, [resetError])

  const clearError = resetError

  const addTask = async (title: string): Promise<boolean> => {
    const trimmed = title.trim()
    if (!trimmed || isSubmittingRef.current) {
      return false
    }

    isSubmittingRef.current = true
    setIsSubmitting(true)
    resetError()

    try {
      const created = await createTask(trimmed)
      mutationVersionRef.current += 1
      setTasks((prev) => [created, ...prev])
      return true
    } catch (err) {
      setMutationError(err, 'Failed to add task.')
      return false
    } finally {
      isSubmittingRef.current = false
      setIsSubmitting(false)
    }
  }

  const editTask = async (id: string, newTitle: string): Promise<boolean> => {
    const trimmed = newTitle.trim()
    if (!trimmed || isTaskLocked(id)) {
      return false
    }

    markTaskBusy(id, true)
    resetError()

    try {
      const updated = await updateTask(id, { title: trimmed })
      mutationVersionRef.current += 1
      setTasks((prev) =>
        prev.map((task) => (task.id === id ? updated : task)),
      )
      return true
    } catch (err) {
      setMutationError(err, 'Failed to update task.')
      return false
    } finally {
      markTaskBusy(id, false)
    }
  }

  const deleteTask = async (id: string): Promise<void> => {
    if (isTaskLocked(id)) {
      return
    }

    markTaskBusy(id, true)
    resetError()

    try {
      await deleteTaskRequest(id)
      mutationVersionRef.current += 1
      setTasks((prev) => prev.filter((task) => task.id !== id))
    } catch (err) {
      setMutationError(err, 'Failed to delete task.')
    } finally {
      markTaskBusy(id, false)
    }
  }

  const toggleTask = async (id: string): Promise<void> => {
    if (isTaskLocked(id)) {
      return
    }

    const currentTask = tasksRef.current.find((task) => task.id === id)
    if (!currentTask) {
      return
    }

    markTaskBusy(id, true)
    resetError()

    try {
      const updated = await updateTask(id, {
        completed: !currentTask.completed,
      })
      mutationVersionRef.current += 1
      setTasks((prev) =>
        prev.map((task) => (task.id === id ? updated : task)),
      )
    } catch (err) {
      setMutationError(err, 'Failed to update task status.')
    } finally {
      markTaskBusy(id, false)
    }
  }

  const clearCompleted = async (): Promise<void> => {
    if (isClearingRef.current || busyIdsRef.current.size > 0) {
      return
    }

    isClearingRef.current = true
    setIsClearingCompleted(true)
    resetError()

    try {
      await clearCompletedTasks()
      mutationVersionRef.current += 1
      setTasks((prev) => prev.filter((task) => !task.completed))
    } catch (err) {
      setMutationError(err, 'Failed to clear completed tasks.')
    } finally {
      isClearingRef.current = false
      setIsClearingCompleted(false)
    }
  }

  return {
    tasks,
    isLoading,
    isSubmitting,
    isClearingCompleted,
    busyTaskIds,
    error,
    canRetry,
    clearError,
    retryLoad,
    addTask,
    editTask,
    deleteTask,
    toggleTask,
    clearCompleted,
  }
}
