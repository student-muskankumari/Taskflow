'use client';

import { QueryClient } from '@tanstack/react-query';

/**
 * Creates a configured QueryClient instance.
 * Called once per app mount (not module-level to support SSR).
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,       // 30s before refetch
        gcTime: 5 * 60_000,     // 5min cache retention
        retry: (failureCount, error) => {
          // Don't retry on 401/403/404
          if (
            typeof error === 'object' &&
            error !== null &&
            'status' in error
          ) {
            const status = (error as { status: number }).status;
            if ([401, 403, 404].includes(status)) return false;
          }
          return failureCount < 2;
        },
        refetchOnWindowFocus: true,
      },
      mutations: {
        retry: false,
      },
    },
  });
}
