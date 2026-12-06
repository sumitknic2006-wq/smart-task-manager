import { useState } from 'react'
import { AlertCircle, CheckSquare, Loader2 } from 'lucide-react'
import { TaskFilters } from './components/TaskFilters'
import { TaskForm } from './components/TaskForm'
import { TaskList } from './components/TaskList'
import { TaskStats } from './components/TaskStats'
import { useTasks } from './hooks/useTasks'
import type { TaskFilter } from './types/task'

function App() {
  const {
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
  } = useTasks()
  const [filter, setFilter] = useState<TaskFilter>('all')

  const totalCount = tasks.length
  const completedCount = tasks.filter((task) => task.completed).length
  const pendingCount = totalCount - completedCount

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'pending') {
      return task.completed === false
    }
    if (filter === 'completed') {
      return task.completed === true
    }
    return true
  })

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-100 via-slate-50 to-white px-4 py-6 text-slate-900 sm:py-12">
      <div className="mx-auto w-full max-w-3xl space-y-5">
        <header className="flex items-center gap-3.5 px-1">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <CheckSquare className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Smart Task Manager
            </h1>
            <p className="mt-0.5 text-sm text-slate-500">
              Organize your daily tasks and track what is left to finish.
            </p>
          </div>
        </header>

        <TaskStats
          totalCount={totalCount}
          pendingCount={pendingCount}
          completedCount={completedCount}
        />

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm sm:p-6">
          <section aria-label="Add task" className="mb-5">
            <TaskForm onAddTask={addTask} isSubmitting={isSubmitting} />
          </section>

          {error && (
            <div
              role="alert"
              className="mb-4 flex flex-col gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-2 sm:items-center">
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 sm:mt-0"
                  aria-hidden="true"
                />
                <span>{error}</span>
              </div>
              <div className="flex shrink-0 items-center gap-2 self-end sm:self-auto">
                {canRetry && (
                  <button
                    type="button"
                    onClick={() => {
                      void retryLoad()
                    }}
                    disabled={isLoading}
                    className="rounded-md border border-rose-300 bg-white px-2.5 py-1 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Retry
                  </button>
                )}
                <button
                  type="button"
                  onClick={clearError}
                  className="rounded-md px-2 py-1 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          <section
            aria-label="Filter tasks"
            className="mb-4 flex flex-col gap-3 border-y border-slate-100 py-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Tasks
            </h2>
            <TaskFilters activeFilter={filter} onFilterChange={setFilter} />
          </section>

          <section aria-label="Task list">
            {isLoading ? (
              <div
                role="status"
                aria-live="polite"
                className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center"
              >
                <Loader2
                  className="mb-2 h-5 w-5 animate-spin text-indigo-600"
                  aria-hidden="true"
                />
                <p className="text-sm font-medium text-slate-600">
                  Loading tasks...
                </p>
              </div>
            ) : (
              <TaskList
                tasks={filteredTasks}
                activeFilter={filter}
                busyTaskIds={busyTaskIds}
                isClearingCompleted={isClearingCompleted}
                onToggle={toggleTask}
                onEdit={editTask}
                onDelete={deleteTask}
              />
            )}
          </section>

          {completedCount > 0 && (
            <div className="mt-4 flex justify-end border-t border-slate-100 pt-4">
              <button
                type="button"
                disabled={isClearingCompleted || busyTaskIds.length > 0}
                onClick={() => {
                  void clearCompleted()
                }}
                className="min-h-9 w-full rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {isClearingCompleted ? 'Clearing...' : 'Clear Completed'}
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

export default App
