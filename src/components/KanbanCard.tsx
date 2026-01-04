'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Task, Priority } from '@/types'
import { useState } from 'react'

interface KanbanCardProps {
  task: Task
  onDelete: (id: string) => void
  onEdit: (id: string, title: string) => void
  onPriorityChange: (id: string, priority: Priority) => void
}

const priorityConfig: Record<Priority, { color: string; label: string; dot: string }> = {
  low: { color: 'text-neutral-500', label: 'Low', dot: 'bg-neutral-500' },
  medium: { color: 'text-sky-400', label: 'Med', dot: 'bg-sky-400' },
  high: { color: 'text-amber-400', label: 'High', dot: 'bg-amber-400' },
  urgent: { color: 'text-rose-400', label: 'Urgent', dot: 'bg-rose-400' },
}

const priorities: Priority[] = ['low', 'medium', 'high', 'urgent']

export default function KanbanCard({ task, onDelete, onEdit, onPriorityChange }: KanbanCardProps) {
  const [showPriority, setShowPriority] = useState(false)

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const config = priorityConfig[task.priority]

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`group relative p-3 bg-dark-surface border border-dark-border rounded-lg cursor-grab active:cursor-grabbing
        ${isDragging ? 'opacity-50 shadow-xl ring-1 ring-neutral-600' : 'hover:border-neutral-600'}`}
    >
      <div className="flex items-start gap-3">
        <div className={`w-1 self-stretch rounded-full ${config.dot} shrink-0 mt-0.5`} style={{ minHeight: '16px' }} />

        <div className="flex-1 min-w-0">
          <p
            className="text-sm text-dark-text break-words leading-relaxed"
            contentEditable
            suppressContentEditableWarning
            onBlur={(e) => onEdit(task.id, e.currentTarget.textContent || task.title)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                e.currentTarget.blur()
              }
            }}
          >
            {task.title}
          </p>

          <div className="mt-2 flex items-center gap-2">
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setShowPriority(!showPriority)
                }}
                onPointerDown={(e) => e.stopPropagation()}
                className={`text-xs ${config.color} hover:opacity-80 transition-opacity`}
              >
                {config.label}
              </button>

              {showPriority && (
                <div
                  className="absolute left-0 top-full mt-1 bg-dark-bg border border-dark-border rounded-md py-1 z-10 shadow-xl"
                  onPointerDown={(e) => e.stopPropagation()}
                >
                  {priorities.map((p) => (
                    <button
                      key={p}
                      onClick={(e) => {
                        e.stopPropagation()
                        onPriorityChange(task.id, p)
                        setShowPriority(false)
                      }}
                      className={`w-full px-3 py-1 text-xs text-left hover:bg-dark-hover ${priorityConfig[p].color} flex items-center gap-2`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${priorityConfig[p].dot}`} />
                      {priorityConfig[p].label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation()
            onDelete(task.id)
          }}
          onPointerDown={(e) => e.stopPropagation()}
          className="opacity-0 group-hover:opacity-100 text-dark-muted hover:text-rose-400 transition-all shrink-0"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  )
}
