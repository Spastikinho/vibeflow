'use client'

import { useNotes } from '@/hooks/useNotes'

export default function NotesArea() {
  const { content, loading, saving, updateContent } = useNotes()

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0

  if (loading) {
    return (
      <div className="h-full flex flex-col">
        <div className="flex-1 bg-dark-bg/50 rounded-lg animate-pulse" />
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      <textarea
        value={content}
        onChange={(e) => updateContent(e.target.value)}
        placeholder="Quick notes, thoughts, links..."
        className="flex-1 w-full p-3 bg-dark-bg border border-dark-border rounded-lg text-sm text-dark-text placeholder:text-dark-muted outline-none focus:border-neutral-500 transition-colors resize-none leading-relaxed"
        spellCheck={false}
      />
      <div className="mt-2 flex items-center justify-between text-xs text-dark-muted">
        <span>{wordCount} words</span>
        <span>{saving ? 'Saving...' : 'Saved'}</span>
      </div>
    </div>
  )
}
