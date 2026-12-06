import { CheckCircle2, Clock, ListTodo } from 'lucide-react'

interface TaskStatsProps {
  totalCount: number
  pendingCount: number
  completedCount: number
}

/**
 * Displays compact dashboard summary cards and a completion progress bar.
 */
export function TaskStats({
  totalCount,
  pendingCount,
  completedCount,
}: TaskStatsProps) {
  const completionPercentage =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100)

  const cards = [
    {
      label: 'Total',
      suffix: ' Tasks',
      count: totalCount,
      icon: ListTodo,
      cardClasses: 'border-slate-200/90 bg-white',
      iconClasses: 'bg-indigo-50 text-indigo-600',
      countClasses: 'text-slate-900',
    },
    {
      label: 'Pending',
      suffix: ' Tasks',
      count: pendingCount,
      icon: Clock,
      cardClasses: 'border-amber-200/80 bg-amber-50/40',
      iconClasses: 'bg-amber-100/80 text-amber-700',
      countClasses: 'text-amber-800',
    },
    {
      label: 'Completed',
      suffix: ' Tasks',
      count: completedCount,
      icon: CheckCircle2,
      cardClasses: 'border-emerald-200/80 bg-emerald-50/40',
      iconClasses: 'bg-emerald-100/80 text-emerald-700',
      countClasses: 'text-emerald-800',
    },
  ] as const

  return (
    <section aria-label="Task summary" className="space-y-3">
      <div className="grid grid-cols-3 gap-2 sm:gap-3.5">
        {cards.map((card) => {
          const Icon = card.icon

          return (
            <div
              key={card.label}
              className={`min-w-0 rounded-xl border p-3 shadow-2xs transition-colors sm:p-4 ${card.cardClasses}`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className="truncate text-[11px] font-medium text-slate-600 sm:text-xs">
                  {card.label}
                  <span className="hidden sm:inline">{card.suffix}</span>
                </span>
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md sm:h-7 sm:w-7 ${card.iconClasses}`}
                >
                  <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                </span>
              </div>
              <p
                className={`mt-1.5 text-lg font-bold tracking-tight tabular-nums sm:mt-2 sm:text-2xl ${card.countClasses}`}
              >
                {card.count}
              </p>
            </div>
          )
        })}
      </div>

      <div className="rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 shadow-2xs sm:px-4 sm:py-3">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-medium text-slate-600">Completion Progress</span>
          <span className="font-semibold tabular-nums text-slate-700">
            {completionPercentage}%
            <span className="hidden font-normal text-slate-500 sm:inline">
              {' '}
              ({completedCount} of {totalCount})
            </span>
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Task completion progress"
          aria-valuenow={completionPercentage}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-2 w-full overflow-hidden rounded-full bg-slate-100"
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              completionPercentage === 100 && totalCount > 0
                ? 'bg-emerald-600'
                : 'bg-indigo-600'
            }`}
            style={{ width: `${completionPercentage}%` }}
          />
        </div>
      </div>
    </section>
  )
}
