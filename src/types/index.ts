export type Priority = 'low' | 'medium' | 'high' | 'urgent'

export interface Task {
  id: string
  title: string
  description?: string
  status: 'todo' | 'in-progress' | 'complete'
  priority: Priority
  createdAt: number
}

export interface TodoItem {
  id: string
  text: string
  completed: boolean
  createdAt: number
}

export interface Note {
  id: string
  content: string
  updatedAt: number
}

export type KanbanColumn = 'todo' | 'in-progress' | 'complete'
