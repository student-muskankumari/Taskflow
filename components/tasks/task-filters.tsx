'use client';

import { TASK_CATEGORIES } from '@/types';
import type { TaskStatus, TaskPriority, TaskCategory } from '@/types';

interface TaskFiltersProps {
  status: TaskStatus | '';
  priority: TaskPriority | '';
  category: TaskCategory | '';
  onFilterChange: (key: 'status' | 'priority' | 'category', value: string) => void;
}

export function TaskFilters({
  status,
  priority,
  category,
  onFilterChange,
}: TaskFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 mb-4">
      {/* Status chips */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {(
          [
            { value: '', label: 'All' },
            { value: 'todo', label: 'To Do' },
            { value: 'in_progress', label: 'In Progress' },
            { value: 'done', label: 'Done' },
          ] as const
        ).map((opt) => (
          <FilterChip
            key={opt.value}
            active={status === opt.value}
            onClick={() => onFilterChange('status', opt.value)}
          >
            {opt.label}
          </FilterChip>
        ))}
      </div>

      <div
        className="w-px h-5 self-center hidden sm:block"
        style={{ background: 'var(--color-border)' }}
      />

      {/* Priority chips */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {(
          [
            { value: '', label: 'Any priority' },
            { value: 'high', label: '↑ High' },
            { value: 'medium', label: '· Medium' },
            { value: 'low', label: '↓ Low' },
          ] as const
        ).map((opt) => (
          <FilterChip
            key={opt.value}
            active={priority === opt.value}
            onClick={() => onFilterChange('priority', opt.value)}
          >
            {opt.label}
          </FilterChip>
        ))}
      </div>

      {/* Category select */}
      <div className="ml-auto">
        <select
          value={category}
          onChange={(e) => onFilterChange('category', e.target.value)}
          className="text-xs py-1.5 px-2.5 rounded-full outline-none transition-all cursor-pointer"
          style={{
            background: category ? 'var(--color-accent-glow)' : 'var(--color-bg-3)',
            border: `1px solid ${category ? 'var(--color-accent)' : 'var(--color-border-2)'}`,
            color: category ? 'var(--color-accent)' : 'var(--color-text-2)',
          }}
          aria-label="Filter by category"
        >
          <option value="">All categories</option>
          {TASK_CATEGORIES.map((cat) => (
            <option key={cat} value={cat} style={{ background: 'var(--color-bg-2)', color: 'var(--color-text)' }}>
              {cat}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="px-3 py-1 rounded-full text-xs font-medium transition-all"
      style={{
        background: active ? 'var(--color-accent-glow)' : 'transparent',
        border: `1px solid ${active ? 'var(--color-accent)' : 'var(--color-border-2)'}`,
        color: active ? 'var(--color-accent)' : 'var(--color-text-2)',
        cursor: 'pointer',
      }}
    >
      {children}
    </button>
  );
}
