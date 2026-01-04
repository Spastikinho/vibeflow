'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { TodoItem } from '@/types'

export function useTodos() {
  const [todos, setTodos] = useState<TodoItem[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const fetchTodos = useCallback(async () => {
    const { data, error } = await supabase
      .from('todos')
      .select('*')
      .order('created_at', { ascending: false })

    if (!error && data) {
      setTodos(data.map(t => ({
        id: t.id,
        text: t.text,
        completed: t.completed,
        createdAt: new Date(t.created_at).getTime(),
      })))
    }
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    fetchTodos()

    const channel = supabase
      .channel('todos-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'todos' }, () => {
        fetchTodos()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase, fetchTodos])

  const addTodo = async (text: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase
      .from('todos')
      .insert({
        user_id: user.id,
        text,
        position: todos.length,
      })
      .select()
      .single()

    if (!error && data) {
      setTodos(prev => [{
        id: data.id,
        text: data.text,
        completed: data.completed,
        createdAt: new Date(data.created_at).getTime(),
      }, ...prev])
    }
  }

  const toggleTodo = async (id: string) => {
    const todo = todos.find(t => t.id === id)
    if (!todo) return

    const { error } = await supabase
      .from('todos')
      .update({ completed: !todo.completed })
      .eq('id', id)

    if (!error) {
      setTodos(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t))
    }
  }

  const deleteTodo = async (id: string) => {
    const { error } = await supabase
      .from('todos')
      .delete()
      .eq('id', id)

    if (!error) {
      setTodos(prev => prev.filter(t => t.id !== id))
    }
  }

  const clearCompleted = async () => {
    const completedIds = todos.filter(t => t.completed).map(t => t.id)

    const { error } = await supabase
      .from('todos')
      .delete()
      .in('id', completedIds)

    if (!error) {
      setTodos(prev => prev.filter(t => !t.completed))
    }
  }

  return { todos, loading, addTodo, toggleTodo, deleteTodo, clearCompleted }
}
