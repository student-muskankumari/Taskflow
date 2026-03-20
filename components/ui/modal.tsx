'use client';

import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  /** Prevent closing by clicking backdrop or pressing Escape */
  locked?: boolean;
  children: React.ReactNode;
  /** Accessible label for the dialog */
  label: string;
  /** Use 'alertdialog' for destructive confirmations */
  role?: 'dialog' | 'alertdialog';
  maxWidth?: number;
}

/**
 * Accessible Modal primitive.
 *
 * Features:
 * - Renders into a portal (outside the React tree)
 * - Focus trap: keeps keyboard focus inside the modal
 * - Escape key closes (unless locked)
 * - Backdrop click closes (unless locked)
 * - Body scroll lock
 * - aria-modal, role, aria-labelledby
 */
export function Modal({
  open,
  onClose,
  locked = false,
  children,
  label,
  role = 'dialog',
  maxWidth = 480,
}: ModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Body scroll lock
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  // Escape key handler
  useEffect(() => {
    if (!open || locked) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, locked, onClose]);

  // Focus trap
  useEffect(() => {
    if (!open) return;
    const el = contentRef.current;
    if (!el) return;

    // Focus first focusable element
    const focusable = el.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    focusable[0]?.focus();

    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const els = Array.from(focusable);
      if (!els.length) return;
      const first = els[0]!;
      const last = els[els.length - 1]!;
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus(); }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };

    el.addEventListener('keydown', handleTab);
    return () => el.removeEventListener('keydown', handleTab);
  }, [open]);

  if (!open) return null;

  const modalContent = (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
      style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => {
        if (!locked && e.target === overlayRef.current) onClose();
      }}
      aria-hidden={!open}
    >
      <div
        ref={contentRef}
        role={role}
        aria-modal="true"
        aria-label={label}
        className="w-full rounded-2xl animate-slide-up overflow-hidden"
        style={{
          maxWidth,
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border-2)',
          boxShadow: 'var(--shadow-card)',
          maxHeight: '90vh',
          overflowY: 'auto',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}

// ── Composable sub-components ──────────────────────────────────

export function ModalHeader({
  title,
  onClose,
  disabled,
}: {
  title: string;
  onClose: () => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between px-6 pt-5 pb-4">
      <h2 className="text-base font-bold" style={{ color: 'var(--color-text)' }}>
        {title}
      </h2>
      <button
        onClick={onClose}
        disabled={disabled}
        className="w-8 h-8 rounded-md flex items-center justify-center transition-colors"
        style={{
          background: 'transparent',
          border: '1px solid var(--color-border)',
          color: 'var(--color-text-2)',
          cursor: disabled ? 'not-allowed' : 'pointer',
        }}
        aria-label="Close"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </div>
  );
}

export function ModalBody({ children }: { children: React.ReactNode }) {
  return <div className="px-6 pb-2">{children}</div>;
}

export function ModalFooter({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="flex justify-end gap-2.5 px-6 py-4 mt-2 border-t"
      style={{ borderColor: 'var(--color-border)' }}
    >
      {children}
    </div>
  );
}
