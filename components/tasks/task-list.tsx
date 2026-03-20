'use client';

import type { Task } from '@/types';
import { TaskCard } from './task-card';

const PER_PAGE = 8;

interface TaskListProps {
  tasks: Task[];
  total: number;
  totalPages: number;
  currentPage: number;
  isLoading: boolean;
  isError: boolean;
  errorMessage: string | null;
  searchQuery: string;
  onPageChange: (page: number) => void;
  onToggle: (id: number) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onAddTask: () => void;
  onRetry: () => void;
}

export function TaskList({
  tasks,
  total,
  totalPages,
  currentPage,
  isLoading,
  isError,
  errorMessage,
  searchQuery,
  onPageChange,
  onToggle,
  onEdit,
  onDelete,
  onAddTask,
  onRetry,
}: TaskListProps) {
  if (isLoading) {
    return (
      <div className="flex flex-col gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center py-14">
        <div
          className="inline-flex items-center justify-center w-12 h-12 rounded-full mb-4"
          style={{ background: 'var(--color-red-bg)' }}
        >
          <ErrorIcon style={{ color: 'var(--color-red)' }} />
        </div>
        <p className="text-base font-semibold mb-1" style={{ color: 'var(--color-text)' }}>
          Failed to load tasks
        </p>
        <p className="text-sm mb-5" style={{ color: 'var(--color-text-2)' }}>
          {errorMessage ?? 'An unexpected error occurred.'}
        </p>
        <button
          onClick={onRetry}
          className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          style={{
            background: 'var(--color-surface-2)',
            color: 'var(--color-text)',
            border: '1px solid var(--color-border-2)',
            cursor: 'pointer',
          }}
        >
          Try again
        </button>
      </div>
    );
  }

  if (!tasks.length) {
    return (
      <div className="text-center py-14">
        <div className="text-4xl mb-3" style={{ opacity: 0.3 }}>📋</div>
        <p className="text-base font-semibold mb-1.5" style={{ color: 'var(--color-text)' }}>
          {searchQuery ? 'No tasks match your search' : 'No tasks yet'}
        </p>
        <p className="text-sm mb-5" style={{ color: 'var(--color-text-2)' }}>
          {searchQuery
            ? `Try a different query or clear your filters.`
            : 'Add your first task to get started.'}
        </p>
        {!searchQuery && (
          <button
            onClick={onAddTask}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium"
            style={{
              background: 'var(--color-accent)',
              color: 'white',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            <PlusIcon /> Add Task
          </button>
        )}
      </div>
    );
  }

  const startItem = (currentPage - 1) * PER_PAGE + 1;
  const endItem = Math.min(currentPage * PER_PAGE, total);

  return (
    <>
      <div className="flex flex-col gap-2">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onToggle={() => onToggle(task.id)}
            onEdit={() => onEdit(task)}
            onDelete={() => onDelete(task)}
          />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-5">
          <p className="text-xs" style={{ color: 'var(--color-text-3)' }}>
            Showing {startItem}–{endItem} of {total} tasks
          </p>
          <div className="flex items-center gap-1">
            <PageButton
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage <= 1}
              aria-label="Previous page"
            >
              ←
            </PageButton>

            {buildPageNumbers(currentPage, totalPages).map((p, i) =>
              p === '...' ? (
                <span
                  key={`ellipsis-${i}`}
                  className="w-8 text-center text-sm"
                  style={{ color: 'var(--color-text-3)' }}
                >
                  …
                </span>
              ) : (
                <PageButton
                  key={p}
                  active={p === currentPage}
                  onClick={() => onPageChange(p as number)}
                  aria-label={`Page ${p}`}
                  aria-current={p === currentPage ? 'page' : undefined}
                >
                  {p}
                </PageButton>
              ),
            )}

            <PageButton
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
              aria-label="Next page"
            >
              →
            </PageButton>
          </div>
        </div>
      )}
    </>
  );
}

function buildPageNumbers(current: number, total: number): (number | '...')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | '...')[] = [1];
  if (current > 3) pages.push('...');
  for (let p = Math.max(2, current - 1); p <= Math.min(total - 1, current + 1); p++) {
    pages.push(p);
  }
  if (current < total - 2) pages.push('...');
  pages.push(total);
  return pages;
}

function PageButton({
  children,
  active,
  disabled,
  onClick,
  ...rest
}: {
  children: React.ReactNode;
  active?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  'aria-label'?: string;
  'aria-current'?: 'page' | undefined;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      {...rest}
      className="w-8 h-8 rounded-md text-xs font-medium transition-all"
      style={{
        background: active ? 'var(--color-accent)' : 'transparent',
        border: `1px solid ${active ? 'var(--color-accent)' : 'var(--color-border)'}`,
        color: active ? 'white' : 'var(--color-text-2)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.35 : 1,
      }}
    >
      {children}
    </button>
  );
}

function SkeletonCard() {
  return (
    <div
      className="flex items-start gap-3 px-4 py-3.5 rounded-xl"
      style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
    >
      <div className="skeleton w-5 h-5 rounded-full mt-0.5 flex-shrink-0" />
      <div className="flex-1 flex flex-col gap-2">
        <div className="skeleton h-3.5 w-2/3 rounded" />
        <div className="skeleton h-3 w-full rounded" />
        <div className="flex gap-2">
          <div className="skeleton h-5 w-14 rounded-full" />
          <div className="skeleton h-5 w-20 rounded-full" />
        </div>
      </div>
    </div>
  );
}

function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function ErrorIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}
