'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'

export function useNotes() {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const supabase = createClient()
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const noteIdRef = useRef<string | null>(null)

  const fetchNotes = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setLoading(false)
      return
    }

    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .eq('user_id', user.id)
      .single()

    if (!error && data) {
      setContent(data.content)
      noteIdRef.current = data.id
    } else if (error?.code === 'PGRST116') {
      // No note exists, create one
      const { data: newNote } = await supabase
        .from('notes')
        .insert({ user_id: user.id, content: '' })
        .select()
        .single()

      if (newNote) {
        noteIdRef.current = newNote.id
      }
    }
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    fetchNotes()
  }, [fetchNotes])

  const updateContent = (newContent: string) => {
    setContent(newContent)

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current)
    }

    saveTimeoutRef.current = setTimeout(async () => {
      if (!noteIdRef.current) return

      setSaving(true)
      await supabase
        .from('notes')
        .update({ content: newContent })
        .eq('id', noteIdRef.current)

      setSaving(false)
    }, 500)
  }

  return { content, loading, saving, updateContent }
}
