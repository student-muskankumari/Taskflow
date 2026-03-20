'use client';

import React, { Component, ErrorInfo } from 'react';

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

/**
 * React Error Boundary
 *
 * Catches unexpected runtime errors in the component tree and
 * displays a recovery UI instead of a blank white screen.
 *
 * Usage:
 *   <ErrorBoundary>
 *     <YourComponent />
 *   </ErrorBoundary>
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    this.setState({ errorInfo: info });

    // In production: send to error monitoring (Sentry, Datadog, etc.)
    // Sentry.captureException(error, { extra: info });
    console.error('[ErrorBoundary] Uncaught error:', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div
          className="min-h-screen flex items-center justify-center p-6"
          style={{ background: 'var(--color-bg)' }}
        >
          <div
            className="w-full max-w-md rounded-2xl p-8 text-center"
            style={{
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
            }}
          >
            {/* Icon */}
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-5"
              style={{ background: 'var(--color-red-bg)' }}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="var(--color-red)"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>

            <h1
              className="text-lg font-bold mb-2"
              style={{ color: 'var(--color-text)' }}
            >
              Something went wrong
            </h1>

            <p
              className="text-sm mb-1"
              style={{ color: 'var(--color-text-2)' }}
            >
              An unexpected error occurred. The error has been logged.
            </p>

            {/* Error detail in development */}
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="mt-4 text-left">
                <summary
                  className="text-xs cursor-pointer mb-2"
                  style={{ color: 'var(--color-text-3)' }}
                >
                  Error details (dev only)
                </summary>
                <pre
                  className="text-xs p-3 rounded-lg overflow-auto max-h-40"
                  style={{
                    background: 'var(--color-bg-3)',
                    color: 'var(--color-red)',
                    fontFamily: 'monospace',
                  }}
                >
                  {this.state.error.message}
                  {'\n\n'}
                  {this.state.error.stack}
                </pre>
              </details>
            )}

            <div className="flex gap-2.5 mt-6">
              <button
                onClick={this.handleReset}
                className="flex-1 py-2.5 rounded-lg text-sm font-medium transition-all"
                style={{
                  background: 'transparent',
                  border: '1px solid var(--color-border-2)',
                  color: 'var(--color-text-2)',
                  cursor: 'pointer',
                }}
              >
                Try again
              </button>
              <button
                onClick={() => window.location.reload()}
                className="flex-1 py-2.5 rounded-lg text-sm font-semibold"
                style={{
                  background: 'var(--color-accent)',
                  color: 'white',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                Reload page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
