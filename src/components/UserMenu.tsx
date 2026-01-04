'use client'

import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useRouter } from 'next/navigation'

export default function UserMenu() {
  const { user, signOut } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const router = useRouter()

  const handleSignOut = async () => {
    await signOut()
    router.push('/login')
    router.refresh()
  }

  if (!user) return null

  const email = user.email || ''
  const initial = email.charAt(0).toUpperCase()

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-8 h-8 rounded-full bg-neutral-800 border border-dark-border flex items-center justify-center text-sm text-dark-text hover:border-neutral-600 transition-colors"
      >
        {initial}
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 top-full mt-2 w-56 bg-dark-surface border border-dark-border rounded-lg shadow-xl z-20 py-1">
            <div className="px-3 py-2 border-b border-dark-border">
              <p className="text-sm text-dark-text truncate">{email}</p>
            </div>
            <button
              onClick={handleSignOut}
              className="w-full px-3 py-2 text-left text-sm text-dark-muted hover:text-dark-text hover:bg-dark-hover transition-colors"
            >
              Sign out
            </button>
          </div>
        </>
      )}
    </div>
  )
}
