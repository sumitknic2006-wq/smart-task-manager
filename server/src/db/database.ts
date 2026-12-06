import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import Database from 'better-sqlite3'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const DEFAULT_DB_PATH = path.resolve(__dirname, '../../data/tasks.db')

let dbInstance: Database.Database | null = null
let healthCheckStatement: Database.Statement<[], { ok: number }> | null = null

/**
 * Initializes the SQLite connection, ensures the data directory exists,
 * and creates the tasks table if it does not already exist.
 */
export function initializeDatabase(
  dbPath: string = process.env.DB_PATH || DEFAULT_DB_PATH,
): Database.Database {
  if (dbInstance) {
    return dbInstance
  }

  try {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true })

    const db = new Database(dbPath)
    db.pragma('journal_mode = WAL')

    const createTasksTableStmt = db.prepare(`
      CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        completed INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL
      )
    `)
    createTasksTableStmt.run()

    healthCheckStatement = db.prepare('SELECT 1 AS ok')
    dbInstance = db
    return db
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unknown database error'
    throw new Error(`Failed to initialize SQLite database: ${message}`, {
      cause: error,
    })
  }
}

/**
 * Returns the initialized SQLite database instance.
 */
export function getDatabase(): Database.Database {
  if (!dbInstance) {
    return initializeDatabase()
  }

  return dbInstance
}

/**
 * Verifies database connectivity using a prepared statement.
 */
export function checkDatabaseHealth(): boolean {
  getDatabase()
  if (!healthCheckStatement) {
    return false
  }

  const row = healthCheckStatement.get()
  return row?.ok === 1
}

/**
 * Closes the active SQLite database connection if open.
 */
export function closeDatabase(): void {
  if (dbInstance) {
    dbInstance.close()
    dbInstance = null
    healthCheckStatement = null
  }
}
