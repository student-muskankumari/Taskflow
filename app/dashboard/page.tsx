'use client';

import { useState, useCallback } from 'react';
import { useTasks } from '@/hooks/use-tasks';
import { useDebounce } from '@/hooks/use-debounce';
import { useTheme } from '@/hooks/use-theme';
import { useAuth } from '@/hooks/use-auth';
import { TaskList } from '@/components/tasks/task-list';
import { TaskFilters } from '@/components/tasks/task-filters';
import { TaskFormModal } from '@/components/tasks/task-form-modal';
import { DeleteConfirmModal } from '@/components/tasks/delete-confirm-modal';
import { StatsRow } from '@/components/tasks/stats-row';
import type { Task, TaskPriority, TaskStatus, TaskCategory } from '@/types';

export default function DashboardPage() {
  const { user } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();
  const [searchInput, setSearchInput] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [formModal, setFormModal] = useState<{ open: boolean; task?: Task }>({ open: false });
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; task?: Task }>({ open: false });

  // 300ms debounced search
  const debouncedSearch = useDebounce(searchInput, 300);

  const {
    tasks,
    total,
    totalPages,
    currentPage,
    isLoading,
    isFetching,
    isError,
    error,
    params,
    setParams,
    setPage,
    refetch,
    createTask,
    updateTask,
    toggleTask,
    deleteTask,
    isCreating,
    isUpdating,
    isDeleting,
  } = useTasks({ search: debouncedSearch });

  // Keep search param in sync with debounced value
  const prevSearch = params.search;
  if (debouncedSearch !== prevSearch) {
    setParams({ search: debouncedSearch });
  }

  const handleFilterChange = useCallback(
    (key: 'status' | 'priority' | 'category', value: string) => {
      setParams({ [key]: value });
    },
    [setParams],
  );

  const handleFormSubmit = useCallback(
    (data: Parameters<typeof createTask>[0]) => {
      if (formModal.task) {
        updateTask(formModal.task.id, data);
      } else {
        createTask(data);
      }
      setFormModal({ open: false });
    },
    [formModal.task, createTask, updateTask],
  );

  const handleDeleteConfirm = useCallback(() => {
    if (deleteModal.task) {
      deleteTask(deleteModal.task.id);
      setDeleteModal({ open: false });
    }
  }, [deleteModal.task, deleteTask]);

  return (
    <>
      {/* Top bar */}
      <header
        className="flex items-center gap-3 px-4 sm:px-6 py-3 border-b flex-shrink-0"
        style={{
          background: 'var(--color-bg-2)',
          borderColor: 'var(--color-border)',
        }}
      >
        {/* Mobile menu toggle */}
        <button
          onClick={() => setSidebarOpen(true)}
          className="sm:hidden flex items-center justify-center w-8 h-8 rounded-md"
          style={{
            background: 'transparent',
            border: '1px solid var(--color-border)',
            color: 'var(--color-text-2)',
          }}
          aria-label="Open menu"
        >
          <MenuIcon />
        </button>

        {/* Search */}
        <div className="flex-1 max-w-md relative">
          <SearchIcon
            className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--color-text-3)', width: 15, height: 15 }}
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search tasks…"
            className="w-full pl-9 pr-3 py-1.5 rounded-md text-sm outline-none transition-all"
            style={{
              background: 'var(--color-bg-3)',
              border: '1px solid var(--color-border)',
              color: 'var(--color-text)',
            }}
            onFocus={(e) => (e.target.style.borderColor = 'var(--color-accent)')}
            onBlur={(e) => (e.target.style.borderColor = 'var(--color-border)')}
          />
          {isFetching && !isLoading && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <div
                className="w-3.5 h-3.5 rounded-full border-2 border-t-transparent animate-spin"
                style={{ borderColor: 'var(--color-accent)', borderTopColor: 'transparent' }}
              />
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="flex items-center justify-center w-8 h-8 rounded-md transition-colors"
            style={{
              background: 'transparent',
              border: '1px solid var(--color-border)',
              color: 'var(--color-text-2)',
            }}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <SunIcon /> : <MoonIcon />}
          </button>

          {/* Add Task */}
          <button
            onClick={() => setFormModal({ open: true })}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all"
            style={{
              background: 'var(--color-accent)',
              color: 'white',
              border: 'none',
            }}
            onMouseEnter={(e) => ((e.target as HTMLElement).style.background = 'var(--color-accent-hover)')}
            onMouseLeave={(e) => ((e.target as HTMLElement).style.background = 'var(--color-accent)')}
          >
            <PlusIcon />
            <span className="hidden xs:inline">Add Task</span>
          </button>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        {/* Stats */}
        <StatsRow tasks={tasks} total={total} />

        {/* Filters */}
        <TaskFilters
          status={params.status as TaskStatus | ''}
          priority={params.priority as TaskPriority | ''}
          category={params.category as TaskCategory | ''}
          onFilterChange={handleFilterChange}
        />

        {/* Task list */}
        <TaskList
          tasks={tasks}
          total={total}
          totalPages={totalPages}
          currentPage={currentPage}
          isLoading={isLoading}
          isError={isError}
          errorMessage={error}
          searchQuery={debouncedSearch}
          onPageChange={setPage}
          onToggle={toggleTask}
          onEdit={(task) => setFormModal({ open: true, task })}
          onDelete={(task) => setDeleteModal({ open: true, task })}
          onAddTask={() => setFormModal({ open: true })}
          onRetry={refetch}
        />
      </div>

      {/* Modals */}
      {formModal.open && (
        <TaskFormModal
          task={formModal.task}
          isSubmitting={isCreating || isUpdating}
          onSubmit={handleFormSubmit}
          onClose={() => setFormModal({ open: false })}
        />
      )}

      {deleteModal.open && deleteModal.task && (
        <DeleteConfirmModal
          task={deleteModal.task}
          isDeleting={isDeleting}
          onConfirm={handleDeleteConfirm}
          onClose={() => setDeleteModal({ open: false })}
        />
      )}
    </>
  );
}

// ── Inline icons (avoids extra deps) ─────────────────────────
function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
function MenuIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}
function SearchIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}
function SunIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  );
}
function MoonIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}
