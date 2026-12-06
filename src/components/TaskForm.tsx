import { useId, useState, type FormEvent } from 'react'
import { Loader2, Plus } from 'lucide-react'

const MAX_TITLE_LENGTH = 200

interface TaskFormProps {
  onAddTask: (title: string) => Promise<boolean> | boolean | void
  isSubmitting?: boolean
}

/**
 * Controlled form for creating a new task with inline empty-title validation.
 */
export function TaskForm({ onAddTask, isSubmitting = false }: TaskFormProps) {
  const [title, setTitle] = useState('')
  const [error, setError] = useState('')
  const inputId = useId()
  const errorId = useId()

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault()

    if (isSubmitting) {
      return
    }

    const trimmed = title.trim()
    if (!trimmed) {
      setError('Please enter a task title.')
      return
    }
    if (trimmed.length > MAX_TITLE_LENGTH) {
      setError(`Task title cannot exceed ${MAX_TITLE_LENGTH} characters.`)
      return
    }

    setError('')
    const result = await onAddTask(trimmed)
    if (result !== false) {
      setTitle('')
    }
  }

  const handleChange = (value: string): void => {
    setTitle(value)
    const trimmed = value.trim()
    if (error && trimmed.length > 0 && trimmed.length <= MAX_TITLE_LENGTH) {
      setError('')
    }
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor={inputId} className="sr-only">
          Task title
        </label>
        <input
          id={inputId}
          type="text"
          value={title}
          onChange={(event) => handleChange(event.target.value)}
          disabled={isSubmitting}
          placeholder="What needs to be done?"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`min-w-0 w-full flex-1 rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 ${
            error
              ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
              : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
          }`}
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Adding...</span>
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Task</span>
            </>
          )}
        </button>
      </form>
      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 text-xs font-medium text-rose-600"
        >
          {error}
        </p>
      )}
    </div>
  )
}
