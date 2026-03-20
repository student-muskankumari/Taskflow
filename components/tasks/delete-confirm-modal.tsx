'use client';

import { useEffect } from 'react';
import type { Task } from '@/types';

interface DeleteConfirmModalProps {
  task: Task;
  isDeleting: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function DeleteConfirmModal({
  task,
  isDeleting,
  onConfirm,
  onClose,
}: DeleteConfirmModalProps) {
  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isDeleting) onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose, isDeleting]);

  // Prevent body scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
      style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => { if (e.target === e.currentTarget && !isDeleting) onClose(); }}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-title"
      aria-describedby="delete-desc"
    >
      <div
        className="w-full max-w-sm rounded-2xl p-6 text-center animate-slide-up"
        style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border-2)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        {/* Icon */}
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4"
          style={{ background: 'var(--color-red-bg)' }}
        >
          <TrashIcon />
        </div>

        <h2
          id="delete-title"
          className="text-base font-bold mb-2"
          style={{ color: 'var(--color-text)' }}
        >
          Delete Task?
        </h2>

        <p
          id="delete-desc"
          className="text-sm mb-6 leading-relaxed"
          style={{ color: 'var(--color-text-2)' }}
        >
          This will permanently delete{' '}
          <strong style={{ color: 'var(--color-text)' }}>
            &ldquo;{task.title}&rdquo;
          </strong>
          . This action cannot be undone.
        </p>

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="flex-1 py-2.5 rounded-lg text-sm font-medium transition-all"
            style={{
              background: 'transparent',
              border: '1px solid var(--color-border-2)',
              color: 'var(--color-text-2)',
              cursor: isDeleting ? 'not-allowed' : 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all"
            style={{
              background: isDeleting ? 'rgba(240,80,80,0.6)' : 'var(--color-red)',
              color: 'white',
              border: 'none',
              cursor: isDeleting ? 'not-allowed' : 'pointer',
            }}
          >
            {isDeleting ? (
              <>
                <div
                  className="w-4 h-4 rounded-full border-2 border-t-transparent animate-spin"
                  style={{ borderColor: 'rgba(255,255,255,0.5)', borderTopColor: 'transparent' }}
                />
                Deleting…
              </>
            ) : (
              'Delete'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function TrashIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--color-red)"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  );
}
