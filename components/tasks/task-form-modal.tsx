'use client';

import { useState, useEffect, useRef, FormEvent } from 'react';
import { validate } from '@/lib/validation';
import { TASK_PRIORITIES, TASK_STATUSES, TASK_CATEGORIES } from '@/types';
import type { Task, TaskFormValues, CreateTaskRequest } from '@/types';

interface TaskFormModalProps {
  task?: Task; // If provided → edit mode
  isSubmitting: boolean;
  onSubmit: (data: CreateTaskRequest) => void;
  onClose: () => void;
}

interface FormErrors {
  title?: string;
  description?: string;
  dueDate?: string;
}

const DEFAULT_VALUES: TaskFormValues = {
  title: '',
  description: '',
  priority: 'medium',
  status: 'todo',
  category: '',
  dueDate: '',
};

export function TaskFormModal({
  task,
  isSubmitting,
  onSubmit,
  onClose,
}: TaskFormModalProps) {
  const isEdit = !!task;
  const titleRef = useRef<HTMLInputElement>(null);

  const [values, setValues] = useState<TaskFormValues>(() =>
    task
      ? {
          title: task.title,
          description: task.description ?? '',
          priority: task.priority,
          status: task.status,
          category: task.category ?? '',
          dueDate: task.dueDate ?? '',
        }
      : DEFAULT_VALUES,
  );
  const [errors, setErrors] = useState<FormErrors>({});

  // Focus title on open
  useEffect(() => {
    const timer = setTimeout(() => titleRef.current?.focus(), 50);
    return () => clearTimeout(timer);
  }, []);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose, isSubmitting]);

  // Prevent body scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const update = <K extends keyof TaskFormValues>(key: K, value: TaskFormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validateForm = (): boolean => {
    const errs: FormErrors = {};
    const titleErr = validate.taskTitle(values.title);
    if (titleErr) errs.title = titleErr;
    const descErr = validate.taskDescription(values.description);
    if (descErr) errs.description = descErr;
    const dueErr = validate.dueDate(values.dueDate);
    if (dueErr) errs.dueDate = dueErr;
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validateForm()) return;

    const payload: CreateTaskRequest = {
      title: values.title.trim(),
      priority: values.priority,
      status: values.status,
      ...(values.description.trim() && { description: values.description.trim() }),
      ...(values.category && { category: values.category }),
      ...(values.dueDate && { dueDate: values.dueDate }),
    };
    onSubmit(payload);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
      style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => { if (e.target === e.currentTarget && !isSubmitting) onClose(); }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="w-full max-w-lg rounded-2xl animate-slide-up overflow-hidden"
        style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border-2)',
          boxShadow: 'var(--shadow-card)',
          maxHeight: '90vh',
          overflowY: 'auto',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 pt-5 pb-0"
        >
          <h2
            id="modal-title"
            className="text-base font-bold"
            style={{ color: 'var(--color-text)' }}
          >
            {isEdit ? 'Edit Task' : 'New Task'}
          </h2>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="w-8 h-8 rounded-md flex items-center justify-center transition-colors"
            style={{
              background: 'transparent',
              border: '1px solid var(--color-border)',
              color: 'var(--color-text-2)',
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
            }}
            aria-label="Close dialog"
          >
            <XIcon />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="px-6 py-5 flex flex-col gap-4">
            {/* Title */}
            <FormField label="Title" required error={errors.title}>
              <input
                ref={titleRef}
                type="text"
                value={values.title}
                onChange={(e) => update('title', e.target.value)}
                placeholder="What needs to be done?"
                maxLength={120}
                disabled={isSubmitting}
                aria-invalid={!!errors.title}
                aria-describedby={errors.title ? 'err-title' : undefined}
                className="w-full px-3 py-2 rounded-md text-sm outline-none transition-all"
                style={{
                  background: 'var(--color-bg-3)',
                  border: `1px solid ${errors.title ? 'var(--color-red)' : 'var(--color-border-2)'}`,
                  color: 'var(--color-text)',
                }}
                onFocus={(e) => {
                  if (!errors.title) e.target.style.borderColor = 'var(--color-accent)';
                }}
                onBlur={(e) => {
                  if (!errors.title) e.target.style.borderColor = 'var(--color-border-2)';
                }}
              />
              {errors.title && (
                <FieldError id="err-title">{errors.title}</FieldError>
              )}
            </FormField>

            {/* Description */}
            <FormField label="Description" error={errors.description}>
              <textarea
                value={values.description}
                onChange={(e) => update('description', e.target.value)}
                placeholder="Add more details (optional)"
                rows={3}
                maxLength={1000}
                disabled={isSubmitting}
                aria-invalid={!!errors.description}
                aria-describedby={errors.description ? 'err-desc' : undefined}
                className="w-full px-3 py-2 rounded-md text-sm outline-none transition-all resize-y"
                style={{
                  background: 'var(--color-bg-3)',
                  border: `1px solid ${errors.description ? 'var(--color-red)' : 'var(--color-border-2)'}`,
                  color: 'var(--color-text)',
                  minHeight: 72,
                }}
                onFocus={(e) => {
                  if (!errors.description) e.target.style.borderColor = 'var(--color-accent)';
                }}
                onBlur={(e) => {
                  if (!errors.description) e.target.style.borderColor = 'var(--color-border-2)';
                }}
              />
              {errors.description && (
                <FieldError id="err-desc">{errors.description}</FieldError>
              )}
            </FormField>

            {/* Priority + Status */}
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Priority" required>
                <Select
                  value={values.priority}
                  onChange={(v) => update('priority', v as TaskFormValues['priority'])}
                  disabled={isSubmitting}
                >
                  {TASK_PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p.charAt(0).toUpperCase() + p.slice(1)}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField label="Status" required>
                <Select
                  value={values.status}
                  onChange={(v) => update('status', v as TaskFormValues['status'])}
                  disabled={isSubmitting}
                >
                  {TASK_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s === 'in_progress' ? 'In Progress' : s.charAt(0).toUpperCase() + s.slice(1)}
                    </option>
                  ))}
                </Select>
              </FormField>
            </div>

            {/* Category + Due Date */}
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Category">
                <Select
                  value={values.category}
                  onChange={(v) => update('category', v as TaskFormValues['category'])}
                  disabled={isSubmitting}
                >
                  <option value="">None</option>
                  {TASK_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </Select>
              </FormField>

              <FormField label="Due Date" error={errors.dueDate}>
                <input
                  type="date"
                  value={values.dueDate}
                  onChange={(e) => update('dueDate', e.target.value)}
                  disabled={isSubmitting}
                  className="w-full px-3 py-2 rounded-md text-sm outline-none transition-all"
                  style={{
                    background: 'var(--color-bg-3)',
                    border: `1px solid ${errors.dueDate ? 'var(--color-red)' : 'var(--color-border-2)'}`,
                    color: 'var(--color-text)',
                    colorScheme: 'dark',
                  }}
                  onFocus={(e) => {
                    if (!errors.dueDate) e.target.style.borderColor = 'var(--color-accent)';
                  }}
                  onBlur={(e) => {
                    if (!errors.dueDate) e.target.style.borderColor = 'var(--color-border-2)';
                  }}
                />
                {errors.dueDate && (
                  <FieldError id="err-due">{errors.dueDate}</FieldError>
                )}
              </FormField>
            </div>
          </div>

          {/* Footer */}
          <div
            className="flex justify-end gap-2.5 px-6 py-4 border-t"
            style={{ borderColor: 'var(--color-border)' }}
          >
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-all"
              style={{
                background: 'transparent',
                border: '1px solid var(--color-border-2)',
                color: 'var(--color-text-2)',
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all"
              style={{
                background: isSubmitting ? 'var(--color-accent-hover)' : 'var(--color-accent)',
                color: 'white',
                border: 'none',
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                opacity: isSubmitting ? 0.8 : 1,
              }}
            >
              {isSubmitting && (
                <div
                  className="w-4 h-4 rounded-full border-2 border-t-transparent animate-spin"
                  style={{ borderColor: 'rgba(255,255,255,0.5)', borderTopColor: 'transparent' }}
                />
              )}
              {isSubmitting ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────────────

function FormField({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label
        className="block text-xs font-semibold uppercase tracking-wide mb-1.5"
        style={{ color: 'var(--color-text-2)' }}
      >
        {label}
        {required && <span style={{ color: 'var(--color-red)', marginLeft: 2 }}>*</span>}
      </label>
      {children}
    </div>
  );
}

function FieldError({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} className="mt-1 text-xs" style={{ color: 'var(--color-red)' }} role="alert">
      {children}
    </p>
  );
}

function Select({
  value,
  onChange,
  disabled,
  children,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className="w-full px-3 py-2 rounded-md text-sm outline-none transition-all"
      style={{
        background: 'var(--color-bg-3)',
        border: '1px solid var(--color-border-2)',
        color: 'var(--color-text)',
        cursor: disabled ? 'not-allowed' : 'pointer',
      }}
      onFocus={(e) => (e.target.style.borderColor = 'var(--color-accent)')}
      onBlur={(e) => (e.target.style.borderColor = 'var(--color-border-2)')}
    >
      {children}
    </select>
  );
}

function XIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
