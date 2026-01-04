'use client'

import { useState } from 'react'
import { useTodos } from '@/hooks/useTodos'

export default function TodoList() {
  const { todos, loading, addTodo, toggleTodo, deleteTodo, clearCompleted } = useTodos()
  const [newTodo, setNewTodo] = useState('')

  const handleAddTodo = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTodo.trim()) return
    await addTodo(newTodo.trim())
    setNewTodo('')
  }

  const activeTodos = todos.filter((t) => !t.completed)
  const completedTodos = todos.filter((t) => t.completed)

  if (loading) {
    return (
      <div className="h-full flex flex-col">
        <div className="h-9 bg-dark-surface/50 rounded-lg animate-pulse mb-3" />
        <div className="flex-1 space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-8 bg-dark-surface/50 rounded animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      <form onSubmit={handleAddTodo} className="mb-4">
        <div className="relative">
          <input
            type="text"
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            placeholder="Add todo..."
            className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg text-sm text-dark-text placeholder:text-dark-muted outline-none focus:border-neutral-500 transition-colors"
          />
          {newTodo && (
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-dark-muted hover:text-dark-text"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </button>
          )}
        </div>
      </form>

      <div className="flex-1 overflow-y-auto space-y-0.5">
        {activeTodos.map((todo) => (
          <div
            key={todo.id}
            className="group flex items-center gap-3 py-2 px-1 hover:bg-dark-hover/50 rounded-lg transition-colors"
          >
            <button
              onClick={() => toggleTodo(todo.id)}
              className="w-4 h-4 rounded-full border border-neutral-600 hover:border-neutral-400 transition-colors shrink-0"
            />
            <span className="flex-1 text-sm text-dark-text truncate">{todo.text}</span>
            <button
              onClick={() => deleteTodo(todo.id)}
              className="opacity-0 group-hover:opacity-100 text-dark-muted hover:text-rose-400 transition-all"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}

        {completedTodos.length > 0 && (
          <>
            <div className="pt-4 pb-2 flex items-center justify-between">
              <span className="text-xs text-dark-muted">Completed ({completedTodos.length})</span>
              <button
                onClick={clearCompleted}
                className="text-xs text-dark-muted hover:text-dark-text transition-colors"
              >
                Clear
              </button>
            </div>
            {completedTodos.map((todo) => (
              <div
                key={todo.id}
                className="group flex items-center gap-3 py-2 px-1 hover:bg-dark-hover/50 rounded-lg transition-colors"
              >
                <button
                  onClick={() => toggleTodo(todo.id)}
                  className="w-4 h-4 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center shrink-0"
                >
                  <svg className="w-2 h-2 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </button>
                <span className="flex-1 text-sm text-dark-muted line-through truncate">{todo.text}</span>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="opacity-0 group-hover:opacity-100 text-dark-muted hover:text-rose-400 transition-all"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </>
        )}

        {todos.length === 0 && (
          <div className="text-center py-8 text-dark-muted text-xs">
            No todos yet
          </div>
        )}
      </div>
    </div>
  )
}
