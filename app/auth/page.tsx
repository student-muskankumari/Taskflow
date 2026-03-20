'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { AuthForm } from '@/components/auth/auth-form';

export default function AuthPage() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  // If already logged in, redirect to dashboard
  useEffect(() => {
    if (isAuthenticated) {
      router.replace('/dashboard');
    }
  }, [isAuthenticated, router]);

  const reason = searchParams.get('reason');

  if (isAuthenticated) {
    return null; // Render nothing while redirecting
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-5"
      style={{ background: 'var(--color-bg)' }}>
      {reason === 'session_expired' && (
        <div
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg text-sm"
          style={{
            background: 'var(--color-amber-bg)',
            color: 'var(--color-amber)',
            border: '1px solid rgba(240,160,48,0.25)',
          }}
        >
          Your session expired. Please sign in again.
        </div>
      )}
      <AuthForm />
    </main>
  );
}
