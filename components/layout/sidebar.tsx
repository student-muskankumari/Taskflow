'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { getInitials } from '@/lib/utils';
import type { TaskStatus, TaskPriority } from '@/types';

interface SidebarProps {
  activeStatus?: TaskStatus | '';
  activePriority?: TaskPriority | '';
  totalCount?: number;
  onStatusFilter?: (status: TaskStatus | '') => void;
  onPriorityFilter?: (priority: TaskPriority | '') => void;
}

export function Sidebar({
  activeStatus = '',
  activePriority = '',
  totalCount = 0,
  onStatusFilter,
  onPriorityFilter,
}: SidebarProps) {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close sidebar on route change / resize
  useEffect(() => {
    const handler = () => setMobileOpen(false);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      toast.info('Logged out successfully.');
    } catch {
      toast.error('Logout failed. Please try again.');
    }
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-4 py-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
        <div className="flex items-center gap-2.5">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: 'var(--color-accent)' }}
          >
            <svg width="16" height="16" viewBox="0 0 20 20" fill="white">
              <path d="M10 2L3 7v6l7 5 7-5V7L10 2zm0 2.3l5 3.5v4.4l-5 3.6-5-3.6V7.8l5-3.5z" />
              <circle cx="10" cy="10" r="2" />
            </svg>
          </div>
          <span className="text-sm font-bold tracking-tight" style={{ color: 'var(--color-text)' }}>
            TaskFlow
          </span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2.5 py-3 overflow-y-auto">
        <NavSection label="Overview">
          <NavItem
            icon={<TasksIcon />}
            label="All Tasks"
            count={totalCount}
            active={activeStatus === '' && activePriority === ''}
            onClick={() => { onStatusFilter?.(''); onPriorityFilter?.(''); }}
          />
        </NavSection>

        <NavSection label="Status">
          {([
            { value: '', label: 'All statuses', dot: 'var(--color-text-3)' },
            { value: 'todo', label: 'To Do', dot: 'var(--color-text-3)' },
            { value: 'in_progress', label: 'In Progress', dot: 'var(--color-blue)' },
            { value: 'done', label: 'Done', dot: 'var(--color-green)' },
          ] as const).map(({ value, label, dot }) => (
            <NavItem
              key={value}
              icon={<StatusDot color={dot} />}
              label={label}
              active={activeStatus === value}
              onClick={() => onStatusFilter?.(value as TaskStatus | '')}
            />
          ))}
        </NavSection>

        <NavSection label="Priority">
          {([
            { value: '', label: 'All priorities', dot: 'var(--color-text-3)' },
            { value: 'high', label: 'High', dot: 'var(--color-red)' },
            { value: 'medium', label: 'Medium', dot: 'var(--color-amber)' },
            { value: 'low', label: 'Low', dot: 'var(--color-green)' },
          ] as const).map(({ value, label, dot }) => (
            <NavItem
              key={value}
              icon={<StatusDot color={dot} />}
              label={label}
              active={activePriority === value}
              onClick={() => onPriorityFilter?.(value as TaskPriority | '')}
            />
          ))}
        </NavSection>
      </nav>

      {/* User footer */}
      <div className="p-2.5 border-t" style={{ borderColor: 'var(--color-border)' }}>
        <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg group">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
            style={{ background: 'var(--color-accent)', color: 'white' }}
          >
            {getInitials(user?.name)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold truncate" style={{ color: 'var(--color-text)' }}>
              {user?.name ?? 'User'}
            </p>
            <p className="text-[11px] truncate" style={{ color: 'var(--color-text-3)' }}>
              {user?.email ?? ''}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ color: 'var(--color-text-3)', background: 'none', border: 'none', cursor: 'pointer' }}
            title="Sign out"
            aria-label="Sign out"
          >
            <LogoutIcon />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className="hidden sm:flex flex-col w-56 flex-shrink-0 border-r"
        style={{
          background: 'var(--color-bg-2)',
          borderColor: 'var(--color-border)',
        }}
      >
        <SidebarContent />
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 z-40 sm:hidden"
            style={{ background: 'rgba(0,0,0,0.5)' }}
            onClick={() => setMobileOpen(false)}
          />
          <aside
            className="fixed left-0 top-0 bottom-0 z-50 w-64 sm:hidden flex flex-col animate-slide-right"
            style={{
              background: 'var(--color-bg-2)',
              borderRight: '1px solid var(--color-border)',
            }}
          >
            <SidebarContent />
          </aside>
        </>
      )}
    </>
  );
}

// ── Nav primitives ─────────────────────────────────────────────

function NavSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <p
        className="text-[10px] font-semibold uppercase tracking-widest px-2.5 mb-1"
        style={{ color: 'var(--color-text-3)' }}
      >
        {label}
      </p>
      {children}
    </div>
  );
}

function NavItem({
  icon,
  label,
  count,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  count?: number;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-sm font-medium transition-all text-left mb-0.5"
      style={{
        background: active ? 'var(--color-accent-glow)' : 'transparent',
        color: active ? 'var(--color-accent)' : 'var(--color-text-2)',
        border: 'none',
        cursor: 'pointer',
      }}
      onMouseEnter={(e) => {
        if (!active) (e.currentTarget as HTMLElement).style.background = 'var(--color-surface-2)';
        if (!active) (e.currentTarget as HTMLElement).style.color = 'var(--color-text)';
      }}
      onMouseLeave={(e) => {
        if (!active) (e.currentTarget as HTMLElement).style.background = 'transparent';
        if (!active) (e.currentTarget as HTMLElement).style.color = 'var(--color-text-2)';
      }}
    >
      <span className="w-4 h-4 flex-shrink-0 flex items-center justify-center">{icon}</span>
      <span className="flex-1 truncate">{label}</span>
      {count !== undefined && (
        <span
          className="text-[11px] px-1.5 py-0.5 rounded-full"
          style={{
            background: active ? 'var(--color-accent-glow)' : 'var(--color-surface-2)',
            color: active ? 'var(--color-accent)' : 'var(--color-text-3)',
          }}
        >
          {count}
        </span>
      )}
    </button>
  );
}

function StatusDot({ color }: { color: string }) {
  return (
    <span
      className="w-2 h-2 rounded-full inline-block flex-shrink-0"
      style={{ background: color }}
    />
  );
}

function TasksIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="6" height="6" rx="1" />
      <path d="M3 15h6m0 4H3m8-4h10M11 11h10M11 7h10" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}
