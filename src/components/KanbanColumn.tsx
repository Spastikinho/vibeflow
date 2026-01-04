'use client'

import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Task, KanbanColumn as ColumnType, Priority } from '@/types'
import KanbanCard from './KanbanCard'
import { useState } from 'react'

interface KanbanColumnProps {
  id: ColumnType
  title: string
  tasks: Task[]
  onAddTask: (status: ColumnType, title: string, priority: Priority) => void
  onDeleteTask: (id: string) => void
  onEditTask: (id: string, title: string) => void
  onPriorityChange: (id: string, priority: Priority) => void
}

const columnConfig: Record<ColumnType, { bg: string; accent: string }> = {
  'todo': { bg: 'bg-neutral-900/50', accent: 'bg-amber-500' },
  'in-progress': { bg: 'bg-neutral-900/50', accent: 'bg-sky-500' },
  'complete': { bg: 'bg-neutral-900/50', accent: 'bg-emerald-500' },
}

export default function KanbanColumn({
  id,
  title,
  tasks,
  onAddTask,
  onDeleteTask,
  onEditTask,
  onPriorityChange
}: KanbanColumnProps) {
  const [isAdding, setIsAdding] = useState(false)
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [newTaskPriority, setNewTaskPriority] = useState<Priority>('medium')

  const { setNodeRef, isOver } = useDroppable({ id })
  const config = columnConfig[id]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (newTaskTitle.trim()) {
      onAddTask(id, newTaskTitle.trim(), newTaskPriority)
      setNewTaskTitle('')
      setNewTaskPriority('medium')
      setIsAdding(false)
    }
  }

  return (
    <div className="flex flex-col w-80 shrink-0">
      <div className="flex items-center gap-3 mb-4 px-1">
        <div className={`w-2 h-2 rounded-full ${config.accent}`} />
        <h3 className="text-sm font-medium text-dark-text">{title}</h3>
        <span className="text-xs text-dark-muted ml-auto">{tasks.length}</span>
      </div>

      <div
        ref={setNodeRef}
        className={`flex-1 flex flex-col gap-2.5 p-3 rounded-xl transition-all min-h-[200px]
          ${config.bg}
          ${isOver ? 'ring-1 ring-neutral-600' : ''}`}
      >
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <KanbanCard
              key={task.id}
              task={task}
              onDelete={onDeleteTask}
              onEdit={onEditTask}
              onPriorityChange={onPriorityChange}
            />
          ))}
        </SortableContext>

        {isAdding ? (
          <form onSubmit={handleSubmit} className="p-3 bg-dark-surface border border-dark-border rounded-lg">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="What needs to be done?"
              className="w-full bg-transparent text-sm text-dark-text placeholder:text-dark-muted outline-none"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setIsAdding(false)
                  setNewTaskTitle('')
                }
              }}
            />

            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-dark-border">
              <span className="text-xs text-dark-muted">Priority:</span>
              <div className="flex gap-1">
                {(['low', 'medium', 'high', 'urgent'] as Priority[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setNewTaskPriority(p)}
                    className={`px-2 py-0.5 text-xs rounded transition-colors ${
                      newTaskPriority === p
                        ? p === 'low' ? 'bg-neutral-600 text-neutral-200'
                        : p === 'medium' ? 'bg-sky-500/20 text-sky-400'
                        : p === 'high' ? 'bg-amber-500/20 text-amber-400'
                        : 'bg-rose-500/20 text-rose-400'
                        : 'text-dark-muted hover:text-dark-text'
                    }`}
                  >
                    {p === 'low' ? 'Low' : p === 'medium' ? 'Med' : p === 'high' ? 'High' : 'Urgent'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 mt-3">
              <button
                type="submit"
                className="px-3 py-1.5 text-xs bg-neutral-700 hover:bg-neutral-600 text-dark-text rounded transition-colors"
              >
                Add task
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAdding(false)
                  setNewTaskTitle('')
                }}
                className="px-3 py-1.5 text-xs text-dark-muted hover:text-dark-text transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center justify-center gap-1.5 p-2.5 text-sm text-dark-muted hover:text-dark-text border border-dashed border-dark-border hover:border-neutral-600 rounded-lg transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
            </svg>
            Add task
          </button>
        )}
      </div>
    </div>
  )
}
