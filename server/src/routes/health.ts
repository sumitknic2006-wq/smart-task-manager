import { Router, type Request, type Response } from 'express'
import { checkDatabaseHealth } from '../db/database.js'

export const healthRouter = Router()

healthRouter.get('/', (_req: Request, res: Response) => {
  try {
    const healthy = checkDatabaseHealth()
    if (!healthy) {
      res.status(503).json({ status: 'error' })
      return
    }

    res.status(200).json({ status: 'ok' })
  } catch (error) {
    console.error('Health check failed:', error)
    res.status(503).json({ status: 'error' })
  }
})
