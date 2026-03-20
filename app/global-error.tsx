'use client';

import { useEffect } from 'react';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Global error page — catches errors that escape all error boundaries.
 * Required by Next.js App Router.
 */
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    // Log to error monitoring in production
    console.error('[GlobalError]', error);
  }, [error]);

  return (
    <html>
      <body style={{ margin: 0, fontFamily: 'system-ui, sans-serif', background: '#0f0f13', color: '#e8e8f0' }}>
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
        }}>
          <div style={{
            textAlign: 'center',
            maxWidth: 400,
            background: '#1a1a24',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 16,
            padding: 40,
          }}>
            <div style={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              background: 'rgba(240,80,80,0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
              fontSize: 24,
            }}>
              ⚠
            </div>
            <h1 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>
              Application Error
            </h1>
            <p style={{ fontSize: 13, color: '#9898b0', marginBottom: 24, lineHeight: 1.6 }}>
              A critical error occurred. Please try refreshing the page.
              {error.digest && (
                <span style={{ display: 'block', marginTop: 8, fontSize: 11, fontFamily: 'monospace', color: '#5a5a72' }}>
                  Error ID: {error.digest}
                </span>
              )}
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button
                onClick={reset}
                style={{
                  padding: '9px 18px',
                  borderRadius: 8,
                  border: '1px solid rgba(255,255,255,0.14)',
                  background: 'transparent',
                  color: '#9898b0',
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: 500,
                }}
              >
                Try again
              </button>
              <button
                onClick={() => window.location.href = '/'}
                style={{
                  padding: '9px 18px',
                  borderRadius: 8,
                  border: 'none',
                  background: '#7c6af7',
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                Go home
              </button>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
