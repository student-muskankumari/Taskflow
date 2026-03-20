import React from 'react';

interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  borderRadius?: string | number;
  className?: string;
}

/**
 * Generic skeleton shimmer element.
 */
export function Skeleton({
  width = '100%',
  height = 16,
  borderRadius = 4,
  className = '',
}: SkeletonProps) {
  return (
    <div
      className={`skeleton ${className}`}
      style={{ width, height, borderRadius }}
    />
  );
}

/**
 * Full task card skeleton for loading state.
 */
export function TaskCardSkeleton() {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 12,
        padding: '14px 16px',
        borderRadius: 'var(--radius)',
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
      }}
    >
      <Skeleton width={20} height={20} borderRadius="50%" />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <Skeleton width="65%" height={14} />
        <Skeleton width="90%" height={12} />
        <div style={{ display: 'flex', gap: 6 }}>
          <Skeleton width={52} height={20} borderRadius={20} />
          <Skeleton width={76} height={20} borderRadius={20} />
          <Skeleton width={60} height={20} borderRadius={20} />
        </div>
      </div>
    </div>
  );
}

/**
 * Stat card skeleton.
 */
export function StatCardSkeleton() {
  return (
    <div
      style={{
        padding: '14px',
        borderRadius: 'var(--radius)',
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
      }}
    >
      <Skeleton width={80} height={10} style={{ marginBottom: 8 }} />
      <Skeleton width={40} height={28} />
    </div>
  );
}
