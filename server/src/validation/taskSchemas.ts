import { z } from 'zod'

const titleSchema = z
  .string({ error: 'Title must be a string' })
  .trim()
  .min(1, 'Title cannot be empty')
  .max(200, 'Title cannot exceed 200 characters')

export const taskStatusQuerySchema = z.enum(['all', 'pending', 'completed'], {
  error: 'Status must be one of: all, pending, completed',
})

export const taskIdParamSchema = z
  .string({ error: 'Task ID must be a string' })
  .trim()
  .min(1, 'Task ID is required')

export const createTaskSchema = z.strictObject({
  title: titleSchema,
})

export const updateTaskSchema = z
  .strictObject({
    title: titleSchema.optional(),
    completed: z
      .boolean({ error: 'Completed must be a boolean' })
      .optional(),
  })
  .refine(
    (data) => data.title !== undefined || data.completed !== undefined,
    {
      message: 'At least one of title or completed must be provided',
    },
  )
