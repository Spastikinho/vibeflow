'use client'

import { useState } from 'react'
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core'
import { arrayMove } from '@dnd-kit/sortable'
import { Task, KanbanColumn as ColumnType, Priority } from '@/types'
import KanbanColumn from './KanbanColumn'
import KanbanCard from './KanbanCard'
import { useTasks } from '@/hooks/useTasks'

const columns: { id: ColumnType; title: string }[] = [
  { id: 'todo', title: 'To Do' },
  { id: 'in-progress', title: 'In Progress' },
  { id: 'complete', title: 'Complete' },
]

export default function KanbanBoard() {
  const { tasks, loading, addTask, updateTask, deleteTask, setTasks } = useTasks()
  const [activeTask, setActiveTask] = useState<Task | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  const getTasksByStatus = (status: ColumnType) => {
    return tasks
      .filter((task) => task.status === status)
      .sort((a, b) => {
        const priorityOrder: Record<Priority, number> = { urgent: 0, high: 1, medium: 2, low: 3 }
        return priorityOrder[a.priority] - priorityOrder[b.priority]
      })
  }

  const handleAddTask = (status: ColumnType, title: string, priority: Priority) => {
    addTask(status, title, priority)
  }

  const handleDeleteTask = (id: string) => {
    deleteTask(id)
  }

  const handleEditTask = (id: string, title: string) => {
    updateTask(id, { title })
  }

  const handlePriorityChange = (id: string, priority: Priority) => {
    updateTask(id, { priority })
  }

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find((t) => t.id === event.active.id)
    if (task) setActiveTask(task)
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    const activeTask = tasks.find((t) => t.id === activeId)
    if (!activeTask) return

    const isOverColumn = columns.some((col) => col.id === overId)

    if (isOverColumn) {
      const newStatus = overId as ColumnType
      if (activeTask.status !== newStatus) {
        setTasks((prev) =>
          prev.map((task) =>
            task.id === activeId ? { ...task, status: newStatus } : task
          )
        )
      }
    } else {
      const overTask = tasks.find((t) => t.id === overId)
      if (overTask && activeTask.status !== overTask.status) {
        setTasks((prev) =>
          prev.map((task) =>
            task.id === activeId ? { ...task, status: overTask.status } : task
          )
        )
      }
    }
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveTask(null)

    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    const activeTask = tasks.find((t) => t.id === activeId)
    if (!activeTask) return

    // Update status in database
    updateTask(activeId, { status: activeTask.status })

    if (activeId === overId) return

    const overTask = tasks.find((t) => t.id === overId)

    if (overTask && activeTask.status === overTask.status) {
      const columnTasks = tasks.filter((t) => t.status === activeTask.status)
      const oldIndex = columnTasks.findIndex((t) => t.id === activeId)
      const newIndex = columnTasks.findIndex((t) => t.id === overId)

      const reordered = arrayMove(columnTasks, oldIndex, newIndex)

      setTasks((prev) => {
        const otherTasks = prev.filter((t) => t.status !== activeTask.status)
        return [...otherTasks, ...reordered]
      })
    }
  }

  if (loading) {
    return (
      <div className="flex gap-6 overflow-x-auto pb-4">
        {columns.map((col) => (
          <div key={col.id} className="w-80 shrink-0 h-64 bg-neutral-900/50 rounded-xl animate-pulse" />
        ))}
      </div>
    )
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-6 overflow-x-auto pb-4">
        {columns.map((col) => (
          <KanbanColumn
            key={col.id}
            id={col.id}
            title={col.title}
            tasks={getTasksByStatus(col.id)}
            onAddTask={handleAddTask}
            onDeleteTask={handleDeleteTask}
            onEditTask={handleEditTask}
            onPriorityChange={handlePriorityChange}
          />
        ))}
      </div>
      <DragOverlay>
        {activeTask ? (
          <KanbanCard
            task={activeTask}
            onDelete={() => {}}
            onEdit={() => {}}
            onPriorityChange={() => {}}
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
