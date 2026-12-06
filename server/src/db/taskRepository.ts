import crypto from 'node:crypto'
import type Database from 'better-sqlite3'
import { getDatabase } from './database.js'
import type { Task, TaskFilter, TaskRow } from '../types/task.js'

interface TaskStatements {
  listAll: Database.Statement<[], TaskRow>
  listByCompleted: Database.Statement<[number], TaskRow>
  findById: Database.Statement<[string], TaskRow>
  insert: Database.Statement<[string, string, number, number]>
  update: Database.Statement<[string, number, string]>
  deleteById: Database.Statement<[string]>
  deleteCompleted: Database.Statement<[]>
}

let cachedDb: Database.Database | null = null
let cachedStatements: TaskStatements | null = null

function getStatements(): TaskStatements {
  const db = getDatabase()
  if (cachedDb === db && cachedStatements) {
    return cachedStatements
  }

  cachedStatements = {
    listAll: db.prepare<[], TaskRow>(
      'SELECT id, title, completed, created_at FROM tasks ORDER BY created_at DESC, rowid DESC',
    ),
    listByCompleted: db.prepare<[number], TaskRow>(
      'SELECT id, title, completed, created_at FROM tasks WHERE completed = ? ORDER BY created_at DESC, rowid DESC',
    ),
    findById: db.prepare<[string], TaskRow>(
      'SELECT id, title, completed, created_at FROM tasks WHERE id = ?',
    ),
    insert: db.prepare<[string, string, number, number]>(
      'INSERT INTO tasks (id, title, completed, created_at) VALUES (?, ?, ?, ?)',
    ),
    update: db.prepare<[string, number, string]>(
      'UPDATE tasks SET title = ?, completed = ? WHERE id = ?',
    ),
    deleteById: db.prepare<[string]>('DELETE FROM tasks WHERE id = ?'),
    deleteCompleted: db.prepare<[]>('DELETE FROM tasks WHERE completed = 1'),
  }
  cachedDb = db

  return cachedStatements
}

function mapRowToTask(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    completed: row.completed === 1,
    createdAt: row.created_at,
  }
}

/**
 * Lists tasks filtered by completion status, sorted newest first.
 */
export function listTasks(status: TaskFilter = 'all'): Task[] {
  const stmts = getStatements()

  const rows =
    status === 'all'
      ? stmts.listAll.all()
      : stmts.listByCompleted.all(status === 'completed' ? 1 : 0)

  return rows.map(mapRowToTask)
}

/**
 * Creates a new task with a server-generated UUID and timestamp.
 */
export function createTask(title: string): Task {
  const stmts = getStatements()
  const id = crypto.randomUUID()
  const createdAt = Date.now()

  stmts.insert.run(id, title, 0, createdAt)

  return {
    id,
    title,
    completed: false,
    createdAt,
  }
}

/**
 * Updates an existing task's title and/or completion status.
 * Returns null if the task does not exist.
 */
export function updateTask(
  id: string,
  updates: { title?: string; completed?: boolean },
): Task | null {
  const stmts = getStatements()
  const existing = stmts.findById.get(id)
  if (!existing) {
    return null
  }

  const nextTitle = updates.title ?? existing.title
  const nextCompleted =
    updates.completed !== undefined
      ? updates.completed
      : existing.completed === 1

  stmts.update.run(nextTitle, nextCompleted ? 1 : 0, id)

  return {
    id: existing.id,
    title: nextTitle,
    completed: nextCompleted,
    createdAt: existing.created_at,
  }
}

/**
 * Deletes all completed tasks and returns the number of deleted rows.
 */
export function deleteCompletedTasks(): number {
  const stmts = getStatements()
  const result = stmts.deleteCompleted.run()
  return result.changes
}

/**
 * Deletes a task by ID. Returns true if a row was deleted.
 */
export function deleteTask(id: string): boolean {
  const stmts = getStatements()
  const result = stmts.deleteById.run(id)
  return result.changes > 0
}
