'use client';

import { formatDate, isOverdue } from '@/lib/utils';
import type { Task } from '@/types';

interface TaskCardProps {
  task: Task;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

const PRIORITY_STYLES: Record<
  string,
  { bg: string; color: string; label: string }
> = {
  high:   { bg: 'var(--color-red-bg)',   color: 'var(--color-red)',   label: 'High' },
  medium: { bg: 'var(--color-amber-bg)', color: 'var(--color-amber)', label: 'Medium' },
  low:    { bg: 'var(--color-green-bg)', color: 'var(--color-green)', label: 'Low' },
};

const STATUS_STYLES: Record<
  string,
  { bg: string; color: string; label: string }
> = {
  todo:        { bg: 'var(--color-surface-2)', color: 'var(--color-text-2)', label: 'To Do' },
  in_progress: { bg: 'var(--color-blue-bg)',   color: 'var(--color-blue)',   label: 'In Progress' },
  done:        { bg: 'var(--color-green-bg)',  color: 'var(--color-green)',  label: 'Done' },
};

export function TaskCard({ task, onToggle, onEdit, onDelete }: TaskCardProps) {
  const isDone = task.status === 'done';
  const overdue = isOverdue(task.dueDate) && !isDone;
  const priorityStyle = PRIORITY_STYLES[task.priority] ?? PRIORITY_STYLES.medium;
  const statusStyle = STATUS_STYLES[task.status] ?? STATUS_STYLES.todo;
  const dateStr = formatDate(task.dueDate);

  return (
    <article
      className="flex items-start gap-3 px-4 py-3.5 rounded-xl transition-all group"
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        opacity: isDone ? 0.65 : 1,
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.borderColor = 'var(--color-border-2)';
        (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.borderColor = 'var(--color-border)';
        (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
      }}
      aria-label={`Task: ${task.title}`}
    >
      {/* Checkbox */}
      <button
        onClick={onToggle}
        className="flex-shrink-0 mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all"
        style={{
          background: isDone ? 'var(--color-green)' : 'transparent',
          borderColor: isDone ? 'var(--color-green)' : 'var(--color-border-2)',
          cursor: 'pointer',
        }}
        onMouseEnter={(e) => {
          if (!isDone) (e.currentTarget as HTMLElement).style.borderColor = 'var(--color-accent)';
        }}
        onMouseLeave={(e) => {
          if (!isDone) (e.currentTarget as HTMLElement).style.borderColor = 'var(--color-border-2)';
        }}
        aria-label={isDone ? 'Mark as incomplete' : 'Mark as complete'}
        aria-pressed={isDone}
      >
        {isDone && (
          <svg width="10" height="10" viewBox="0 0 12 12" fill="none"
            stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="2,6 5,9 10,3" />
          </svg>
        )}
      </button>

      {/* Body */}
      <div className="flex-1 min-w-0">
        <p
          className="text-sm font-medium mb-0.5 truncate"
          style={{
            color: 'var(--color-text)',
            textDecoration: isDone ? 'line-through' : 'none',
          }}
        >
          {task.title}
        </p>

        {task.description && (
          <p
            className="text-xs mb-2 line-clamp-2"
            style={{ color: 'var(--color-text-2)', lineHeight: 1.5 }}
          >
            {task.description}
          </p>
        )}

        {/* Badges */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Priority */}
          <Badge bg={priorityStyle.bg} color={priorityStyle.color}>
            {priorityStyle.label}
          </Badge>

          {/* Status */}
          <Badge bg={statusStyle.bg} color={statusStyle.color}>
            {statusStyle.label}
          </Badge>

          {/* Category */}
          {task.category && (
            <Badge bg="var(--color-surface-2)" color="var(--color-text-3)">
              {task.category}
            </Badge>
          )}

          {/* Due date */}
          {dateStr && (
            <span
              className="text-[11px] ml-auto"
              style={{ color: overdue ? 'var(--color-red)' : 'var(--color-text-3)' }}
            >
              {overdue ? `⚠ Overdue · ` : ''}{dateStr}
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
        <ActionButton onClick={onEdit} label="Edit task">
          <EditIcon />
        </ActionButton>
        <ActionButton onClick={onDelete} label="Delete task" danger>
          <TrashIcon />
        </ActionButton>
      </div>
    </article>
  );
}

function Badge({
  children,
  bg,
  color,
}: {
  children: React.ReactNode;
  bg: string;
  color: string;
}) {
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium"
      style={{ background: bg, color }}
    >
      {children}
    </span>
  );
}

function ActionButton({
  children,
  onClick,
  label,
  danger,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
  danger?: boolean;
}) {
  return (
    <button
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      className="w-7 h-7 rounded-md flex items-center justify-center transition-all"
      style={{
        background: 'transparent',
        border: 'none',
        color: 'var(--color-text-3)',
        cursor: 'pointer',
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.background = danger
          ? 'var(--color-red-bg)'
          : 'var(--color-surface-2)';
        (e.currentTarget as HTMLElement).style.color = danger
          ? 'var(--color-red)'
          : 'var(--color-text)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.background = 'transparent';
        (e.currentTarget as HTMLElement).style.color = 'var(--color-text-3)';
      }}
      aria-label={label}
      title={label}
    >
      {children}
    </button>
  );
}

function EditIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  );
}
