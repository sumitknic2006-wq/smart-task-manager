import { CheckCircle2, ClipboardList, Clock } from 'lucide-react'
import type { Task, TaskFilter } from '../types/task'
import { TaskItem } from './TaskItem'

interface TaskListProps {
  tasks: Task[]
  activeFilter?: TaskFilter
  onToggle: (id: string) => Promise<void> | void
  onEdit: (id: string, newTitle: string) => Promise<boolean> | boolean | void
  onDelete: (id: string) => Promise<void> | void
  busyTaskIds?: string[]
  isClearingCompleted?: boolean
}

const EMPTY_STATE_BY_FILTER: Record<
  TaskFilter,
  { title: string; description: string; icon: typeof ClipboardList }
> = {
  all: {
    title: 'No tasks yet. Add your first task!',
    description: 'Use the input above to capture what you want to work on.',
    icon: ClipboardList,
  },
  pending: {
    title: 'No pending tasks.',
    description: 'Everything on your list is currently completed.',
    icon: Clock,
  },
  completed: {
    title: 'No completed tasks yet.',
    description: 'Check off a pending task to see it listed here.',
    icon: CheckCircle2,
  },
}

/**
 * Renders the list of tasks or a contextual empty state for the active filter.
 */
export function TaskList({
  tasks,
  activeFilter = 'all',
  onToggle,
  onEdit,
  onDelete,
  busyTaskIds = [],
  isClearingCompleted = false,
}: TaskListProps) {
  if (tasks.length === 0) {
    const emptyState = EMPTY_STATE_BY_FILTER[activeFilter]
    const Icon = emptyState.icon

    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-10 text-center">
        <div className="mx-auto mb-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-400 shadow-2xs ring-1 ring-slate-200/80">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="text-sm font-medium text-slate-700">{emptyState.title}</p>
        <p className="mt-1 text-xs text-slate-500">{emptyState.description}</p>
      </div>
    )
  }

  return (
    <ul className="space-y-2.5">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          isBusy={isClearingCompleted || busyTaskIds.includes(task.id)}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  )
}
