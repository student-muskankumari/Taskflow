'use client';

import { useToast } from '@/hooks/use-toast';
import type { ToastVariant } from '@/hooks/use-toast';

const VARIANT_STYLES: Record<
  ToastVariant,
  { dot: string; border: string }
> = {
  success: { dot: 'bg-[var(--color-green)]', border: 'border-[var(--color-green)]/20' },
  error:   { dot: 'bg-[var(--color-red)]',   border: 'border-[var(--color-red)]/20' },
  info:    { dot: 'bg-[var(--color-accent)]', border: 'border-[var(--color-accent)]/20' },
  warning: { dot: 'bg-[var(--color-amber)]',  border: 'border-[var(--color-amber)]/20' },
};

export function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (!toasts.length) return null;

  return (
    <div
      role="region"
      aria-label="Notifications"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2 pointer-events-none"
    >
      {toasts.map((toast) => {
        const styles = VARIANT_STYLES[toast.variant];
        return (
          <div
            key={toast.id}
            role="alert"
            onClick={() => removeToast(toast.id)}
            className={[
              'pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-[var(--radius)]',
              'bg-[var(--color-surface)] border border-[var(--color-border-2)]',
              'shadow-[var(--shadow-card)] cursor-pointer animate-slide-right',
              'min-w-[260px] max-w-sm text-sm text-[var(--color-text)]',
              styles.border,
            ].join(' ')}
          >
            <span
              className={`w-2 h-2 rounded-full flex-shrink-0 ${styles.dot}`}
              aria-hidden="true"
            />
            <span className="flex-1">{toast.message}</span>
            <button
              onClick={(e) => { e.stopPropagation(); removeToast(toast.id); }}
              className="text-[var(--color-text-3)] hover:text-[var(--color-text)] transition-colors ml-1 flex-shrink-0"
              aria-label="Dismiss notification"
            >
              ✕
            </button>
          </div>
        );
      })}
    </div>
  );
}
