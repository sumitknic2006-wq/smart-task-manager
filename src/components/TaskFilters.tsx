import type { TaskFilter } from '../types/task'

interface TaskFiltersProps {
  activeFilter: TaskFilter
  onFilterChange: (filter: TaskFilter) => void
}

const FILTER_OPTIONS: ReadonlyArray<{ label: string; value: TaskFilter }> = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Completed', value: 'completed' },
]

/**
 * Renders accessible filter buttons for All, Pending, and Completed tasks.
 */
export function TaskFilters({ activeFilter, onFilterChange }: TaskFiltersProps) {
  return (
    <div
      role="group"
      aria-label="Filter tasks"
      className="flex w-full flex-wrap gap-2 sm:w-auto"
    >
      {FILTER_OPTIONS.map((option) => {
        const isActive = activeFilter === option.value

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onFilterChange(option.value)}
            className={`min-h-9 flex-1 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 sm:flex-initial ${
              isActive
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
