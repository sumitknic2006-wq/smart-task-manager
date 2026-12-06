export interface Task {
  id: string
  title: string
  completed: boolean
  createdAt: number
}

export type TaskFilter = 'all' | 'pending' | 'completed'

export interface TaskRow {
  id: string
  title: string
  completed: number
  created_at: number
}
