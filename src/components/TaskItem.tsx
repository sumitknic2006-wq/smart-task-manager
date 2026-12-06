import { useId, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Check, Pencil, Trash2, X } from 'lucide-react'
import type { Task } from '../types/task'

const MAX_TITLE_LENGTH = 200

interface TaskItemProps {
  task: Task
  onToggle: (id: string) => Promise<void> | void
  onEdit: (id: string, newTitle: string) => Promise<boolean> | boolean | void
  onDelete: (id: string) => Promise<void> | void
  isBusy?: boolean
}

/**
 * Renders a single task row with completion toggle, inline editing, and delete action.
 */
export function TaskItem({
  task,
  onToggle,
  onEdit,
  onDelete,
  isBusy = false,
}: TaskItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [draftTitle, setDraftTitle] = useState(task.title)
  const [editError, setEditError] = useState('')
  const checkboxId = useId()
  const editInputId = useId()
  const editErrorId = useId()

  const handleStartEdit = (): void => {
    if (isBusy) {
      return
    }
    setDraftTitle(task.title)
    setEditError('')
    setIsEditing(true)
  }

  const handleCancelEdit = (): void => {
    if (isBusy) {
      return
    }
    setDraftTitle(task.title)
    setEditError('')
    setIsEditing(false)
  }

  const handleSaveEdit = async (
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault()

    if (isBusy) {
      return
    }

    const trimmed = draftTitle.trim()
    if (!trimmed) {
      setEditError('Task title cannot be empty.')
      return
    }
    if (trimmed.length > MAX_TITLE_LENGTH) {
      setEditError(`Task title cannot exceed ${MAX_TITLE_LENGTH} characters.`)
      return
    }

    setEditError('')
    const result = await onEdit(task.id, trimmed)
    if (result !== false) {
      setIsEditing(false)
    }
  }

  const handleDraftChange = (value: string): void => {
    setDraftTitle(value)
    const trimmed = value.trim()
    if (
      editError &&
      trimmed.length > 0 &&
      trimmed.length <= MAX_TITLE_LENGTH
    ) {
      setEditError('')
    }
  }

  const handleEditKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === 'Escape') {
      handleCancelEdit()
    }
  }

  if (isEditing) {
    return (
      <li className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-3.5">
        <form
          onSubmit={handleSaveEdit}
          className="flex flex-col gap-2.5 sm:flex-row sm:items-center"
        >
          <label htmlFor={editInputId} className="sr-only">
            Edit task title
          </label>
          <input
            id={editInputId}
            type="text"
            value={draftTitle}
            onChange={(event) => handleDraftChange(event.target.value)}
            onKeyDown={handleEditKeyDown}
            disabled={isBusy}
            autoFocus
            aria-invalid={Boolean(editError)}
            aria-describedby={editError ? editErrorId : undefined}
            className={`min-w-0 w-full flex-1 rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-50 ${
              editError
                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
            }`}
          />
          <div className="flex items-center justify-end gap-2">
            <button
              type="submit"
              disabled={isBusy}
              aria-label="Save task title"
              className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isBusy ? 'Saving...' : 'Save'}</span>
            </button>
            <button
              type="button"
              onClick={handleCancelEdit}
              disabled={isBusy}
              aria-label="Cancel editing"
              className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cancel</span>
            </button>
          </div>
        </form>
        {editError && (
          <p
            id={editErrorId}
            role="alert"
            className="mt-1.5 text-xs font-medium text-rose-600"
          >
            {editError}
          </p>
        )}
      </li>
    )
  }

  return (
    <li
      className={`flex items-start justify-between gap-3 rounded-xl border px-3.5 py-3 shadow-2xs transition-colors sm:items-center sm:px-4 ${
        task.completed
          ? 'border-slate-200/70 bg-slate-50/70'
          : 'border-slate-200/90 bg-white hover:border-slate-300'
      } ${isBusy ? 'opacity-70' : ''}`}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
        <input
          id={checkboxId}
          type="checkbox"
          checked={task.completed}
          disabled={isBusy}
          onChange={() => {
            void onToggle(task.id)
          }}
          aria-label={`Mark "${task.title}" as ${task.completed ? 'pending' : 'completed'}`}
          className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border-slate-300 accent-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed sm:mt-0"
        />
        <label
          htmlFor={checkboxId}
          className={`min-w-0 flex-1 cursor-pointer [overflow-wrap:anywhere] py-0.5 text-sm leading-snug ${
            task.completed
              ? 'text-slate-500 line-through'
              : 'font-medium text-slate-800'
          }`}
        >
          {task.title}
        </label>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={handleStartEdit}
          disabled={isBusy}
          aria-label={`Edit "${task.title}"`}
          className="inline-flex min-h-9 min-w-9 items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 sm:px-3"
        >
          <Pencil className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Edit</span>
        </button>
        <button
          type="button"
          onClick={() => {
            void onDelete(task.id)
          }}
          disabled={isBusy}
          aria-label={`Delete "${task.title}"`}
          className="inline-flex min-h-9 min-w-9 items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 sm:px-3"
        >
          <Trash2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Delete</span>
        </button>
      </div>
    </li>
  )
}
