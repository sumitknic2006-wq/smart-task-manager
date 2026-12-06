import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express, { type NextFunction, type Request, type Response } from 'express'
import { closeDatabase, initializeDatabase } from './db/database.js'
import { healthRouter } from './routes/health.js'
import { tasksRouter } from './routes/tasks.js'

const DEFAULT_PORT = 5001

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const CLIENT_DIST_DIR = path.resolve(__dirname, '../../dist')
const CLIENT_INDEX_HTML = path.join(CLIENT_DIST_DIR, 'index.html')

interface BodyParserError extends Error {
  status?: number
  type?: string
}

function getServerPort(): number {
  const rawPort = process.env.PORT
  if (!rawPort) {
    return DEFAULT_PORT
  }

  const parsed = Number(rawPort)
  if (!Number.isInteger(parsed) || parsed <= 0 || parsed > 65535) {
    throw new Error(`Invalid PORT environment variable: "${rawPort}"`)
  }

  return parsed
}

function isMalformedJsonError(err: unknown): boolean {
  if (!(err instanceof SyntaxError)) {
    return false
  }

  const parserErr = err as BodyParserError
  return parserErr.status === 400 || parserErr.type === 'entity.parse.failed'
}

function isPayloadTooLargeError(err: unknown): boolean {
  if (typeof err !== 'object' || err === null) {
    return false
  }

  const parserErr = err as BodyParserError
  return parserErr.status === 413 || parserErr.type === 'entity.too.large'
}

function startServer(): void {
  const isProduction = process.env.NODE_ENV === 'production'

  try {
    initializeDatabase()
  } catch (error) {
    console.error('Database startup error:', error)
    process.exit(1)
  }

  let port: number
  try {
    port = getServerPort()
  } catch (error) {
    console.error('Server configuration error:', error)
    closeDatabase()
    process.exit(1)
  }

  if (isProduction && !fs.existsSync(CLIENT_INDEX_HTML)) {
    console.error(
      `Production startup error: frontend build not found at "${CLIENT_INDEX_HTML}". Run the root frontend build before starting in production.`,
    )
    closeDatabase()
    process.exit(1)
  }

  const app = express()
  app.disable('x-powered-by')
  app.use(express.json({ limit: '16kb' }))

  app.use('/api/health', healthRouter)
  app.use('/api/tasks', tasksRouter)
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'Not found' })
  })

  if (isProduction) {
    app.use(express.static(CLIENT_DIST_DIR))
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(CLIENT_INDEX_HTML)
    })
  }

  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: 'Not found' })
  })

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (isMalformedJsonError(err)) {
      res.status(400).json({ error: 'Invalid JSON payload' })
      return
    }

    if (isPayloadTooLargeError(err)) {
      res.status(413).json({ error: 'Request payload too large' })
      return
    }

    console.error('Unhandled server error:', err)
    res.status(500).json({ error: 'Internal server error' })
  })

  const server = app.listen(port, () => {
    console.log(`Server listening on http://localhost:${port}`)
  })

  server.on('error', (error: NodeJS.ErrnoException) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${port} is already in use.`)
    } else {
      console.error('Server startup error:', error)
    }
    closeDatabase()
    process.exit(1)
  })

  const shutdown = (): void => {
    server.close(() => {
      closeDatabase()
      process.exit(0)
    })
  }

  process.on('SIGINT', shutdown)
  process.on('SIGTERM', shutdown)
}

startServer()
