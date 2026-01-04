import KanbanBoard from '@/components/KanbanBoard'
import TodoList from '@/components/TodoList'
import NotesArea from '@/components/NotesArea'
import UserMenu from '@/components/UserMenu'

export default function Home() {
  return (
    <main className="h-screen flex flex-col p-8 overflow-hidden">
      <header className="mb-8 shrink-0 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-dark-text tracking-tight">vibeflow</h1>
          <p className="text-sm text-dark-muted mt-1">stay in the zone</p>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 text-xs text-dark-muted">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            synced
          </span>
          <UserMenu />
        </div>
      </header>

      <div className="flex-1 flex gap-8 min-h-0">
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 overflow-hidden">
            <KanbanBoard />
          </div>
        </div>

        <div className="w-80 shrink-0 flex flex-col gap-6">
          <div className="flex-1 min-h-0 flex flex-col bg-neutral-900/30 rounded-xl p-4">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-medium text-dark-text">Quick Todos</h2>
            </div>
            <div className="flex-1 min-h-0 overflow-hidden">
              <TodoList />
            </div>
          </div>

          <div className="flex-1 min-h-0 flex flex-col bg-neutral-900/30 rounded-xl p-4">
            <div className="mb-4">
              <h2 className="text-sm font-medium text-dark-text">Notes</h2>
            </div>
            <div className="flex-1 min-h-0">
              <NotesArea />
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
