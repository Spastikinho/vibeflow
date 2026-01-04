'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Task, Priority, KanbanColumn } from '@/types'

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const fetchTasks = useCallback(async () => {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .order('position', { ascending: true })

    if (!error && data) {
      setTasks(data.map(t => ({
        id: t.id,
        title: t.title,
        description: t.description || undefined,
        status: t.status as KanbanColumn,
        priority: t.priority as Priority,
        createdAt: new Date(t.created_at).getTime(),
      })))
    }
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    fetchTasks()

    const channel = supabase
      .channel('tasks-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, () => {
        fetchTasks()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase, fetchTasks])

  const addTask = async (status: KanbanColumn, title: string, priority: Priority) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase
      .from('tasks')
      .insert({
        user_id: user.id,
        title,
        status,
        priority,
        position: tasks.filter(t => t.status === status).length,
      })
      .select()
      .single()

    if (!error && data) {
      setTasks(prev => [...prev, {
        id: data.id,
        title: data.title,
        description: data.description || undefined,
        status: data.status as KanbanColumn,
        priority: data.priority as Priority,
        createdAt: new Date(data.created_at).getTime(),
      }])
    }
  }

  const updateTask = async (id: string, updates: Partial<Pick<Task, 'title' | 'status' | 'priority'>>) => {
    const { error } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', id)

    if (!error) {
      setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t))
    }
  }

  const deleteTask = async (id: string) => {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id)

    if (!error) {
      setTasks(prev => prev.filter(t => t.id !== id))
    }
  }

  return { tasks, loading, addTask, updateTask, deleteTask, setTasks }
}
