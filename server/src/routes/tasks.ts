import { Router, type Request, type Response } from 'express'
import {
  createTask,
  deleteCompletedTasks,
  deleteTask,
  listTasks,
  updateTask,
} from '../db/taskRepository.js'
import {
  createTaskSchema,
  taskIdParamSchema,
  taskStatusQuerySchema,
  updateTaskSchema,
} from '../validation/taskSchemas.js'

export const tasksRouter = Router()

tasksRouter.get('/', (req: Request, res: Response) => {
  const rawStatus = req.query.status
  if (rawStatus === undefined) {
    res.status(200).json({ tasks: listTasks('all') })
    return
  }

  const parsedStatus = taskStatusQuerySchema.safeParse(rawStatus)
  if (!parsedStatus.success) {
    res.status(400).json({
      error:
        parsedStatus.error.issues[0]?.message ?? 'Invalid status parameter',
    })
    return
  }

  res.status(200).json({ tasks: listTasks(parsedStatus.data) })
})

tasksRouter.post('/', (req: Request, res: Response) => {
  const parsedBody = createTaskSchema.safeParse(req.body)
  if (!parsedBody.success) {
    res.status(400).json({
      error: parsedBody.error.issues[0]?.message ?? 'Invalid request body',
    })
    return
  }

  const task = createTask(parsedBody.data.title)
  res.status(201).json({ task })
})

// Must be registered before DELETE /:id so "completed" is not treated as an ID.
tasksRouter.delete('/completed', (_req: Request, res: Response) => {
  const deletedCount = deleteCompletedTasks()
  res.status(200).json({ deletedCount })
})

tasksRouter.patch('/:id', (req: Request, res: Response) => {
  const parsedId = taskIdParamSchema.safeParse(req.params.id)
  if (!parsedId.success) {
    res.status(400).json({
      error: parsedId.error.issues[0]?.message ?? 'Invalid task ID',
    })
    return
  }

  const parsedBody = updateTaskSchema.safeParse(req.body)
  if (!parsedBody.success) {
    res.status(400).json({
      error: parsedBody.error.issues[0]?.message ?? 'Invalid request body',
    })
    return
  }

  const updated = updateTask(parsedId.data, parsedBody.data)
  if (!updated) {
    res.status(404).json({ error: 'Task not found' })
    return
  }

  res.status(200).json({ task: updated })
})

tasksRouter.delete('/:id', (req: Request, res: Response) => {
  const parsedId = taskIdParamSchema.safeParse(req.params.id)
  if (!parsedId.success) {
    res.status(400).json({
      error: parsedId.error.issues[0]?.message ?? 'Invalid task ID',
    })
    return
  }

  const deleted = deleteTask(parsedId.data)
  if (!deleted) {
    res.status(404).json({ error: 'Task not found' })
    return
  }

  res.status(200).json({ deletedId: parsedId.data })
})
