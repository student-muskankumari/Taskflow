'use client';

import { useMemo } from 'react';
import { isOverdue } from '@/lib/utils';
import type { Task } from '@/types';

interface StatsRowProps {
  tasks: Task[];
  total: number;
}

export function StatsRow({ tasks, total }: StatsRowProps) {
  const stats = useMemo(() => {
    const done = tasks.filter((t) => t.status === 'done').length;
    const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
    const overdue = tasks.filter((t) => isOverdue(t.dueDate) && t.status !== 'done').length;
    const completionRate = tasks.length > 0 ? Math.round((done / tasks.length) * 100) : 0;
    return { done, inProgress, overdue, completionRate };
  }, [tasks]);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-5">
      <StatCard label="Total Tasks" value={total} />
      <StatCard label="Completed" value={stats.done} color="var(--color-green)" />
      <StatCard label="In Progress" value={stats.inProgress} color="var(--color-blue)" />
      <StatCard
        label="Overdue"
        value={stats.overdue}
        color={stats.overdue > 0 ? 'var(--color-red)' : undefined}
      />
    </div>
  );
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color?: string;
}) {
  return (
    <div
      className="rounded-xl p-3.5"
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
      }}
    >
      <p
        className="text-[11px] font-semibold uppercase tracking-wide mb-1.5"
        style={{ color: 'var(--color-text-3)' }}
      >
        {label}
      </p>
      <p
        className="text-2xl font-bold tracking-tight"
        style={{ color: color ?? 'var(--color-text)' }}
      >
        {value}
      </p>
    </div>
  );
}
