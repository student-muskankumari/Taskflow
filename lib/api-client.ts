/**
 * Axios API Client
 *
 * Features:
 * - Authorization header injection
 * - Automatic token refresh on 401
 * - Request queuing during refresh (no duplicate refresh calls)
 * - Auto-retry failed requests after successful refresh
 * - Refresh failure → force logout
 * - Network error handling
 * - Typed error responses
 */

import axios, {
  AxiosInstance,
  AxiosError,
  InternalAxiosRequestConfig,
} from 'axios';
import { TokenStore } from './token-store';
import type { RefreshResponse, ApiError } from '@/types';

// Augment Axios config to track retry state
interface ExtendedAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

// Callbacks for handling forced logout (injected from auth context)
type LogoutCallback = (reason?: string) => void;
let onForcedLogout: LogoutCallback | null = null;

export function setForcedLogoutCallback(cb: LogoutCallback): void {
  onForcedLogout = cb;
}

// ── Refresh queue management ──────────────────────────────────
let isRefreshing = false;
type QueueItem = {
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
};
let refreshQueue: QueueItem[] = [];

function processQueue(error: unknown, token: string | null): void {
  refreshQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else if (token) resolve(token);
  });
  refreshQueue = [];
}

// ── Create instance ───────────────────────────────────────────
export const apiClient: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? '/api',
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
});

// ── Request interceptor: inject access token ──────────────────
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = TokenStore.getAccessToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ── Response interceptor: handle 401 + refresh ────────────────
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiError>) => {
    const originalRequest = error.config as ExtendedAxiosRequestConfig | undefined;

    // Only attempt refresh on 401, and only once per request
    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry
    ) {
      const refreshToken = TokenStore.getRefreshToken();

      // No refresh token → force logout immediately
      if (!refreshToken) {
        TokenStore.clearTokens();
        onForcedLogout?.('no_refresh_token');
        return Promise.reject(normalizeError(error));
      }

      // If already refreshing → queue this request
      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          refreshQueue.push({ resolve, reject });
        })
          .then((newToken) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
            }
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(normalizeError(err)));
      }

      // Begin refresh
      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const { data } = await axios.post<RefreshResponse>(
          `${process.env.NEXT_PUBLIC_API_URL ?? '/api'}/auth/refresh`,
          { refreshToken },
        );

        TokenStore.setTokens(data.accessToken, data.refreshToken);
        processQueue(null, data.accessToken);
        isRefreshing = false;

        // Retry the original request with new token
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        }
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        isRefreshing = false;
        TokenStore.clearTokens();
        onForcedLogout?.('refresh_failed');
        return Promise.reject(normalizeError(refreshError));
      }
    }

    return Promise.reject(normalizeError(error));
  },
);

// ── Error normalization ───────────────────────────────────────
function normalizeError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<ApiError>;
    if (!axiosErr.response) {
      // Network error
      return {
        message: 'Network error. Please check your connection.',
        status: 0,
      };
    }
    return {
      message:
        axiosErr.response.data?.message ??
        axiosErr.message ??
        'An unexpected error occurred.',
      status: axiosErr.response.status,
      errors: axiosErr.response.data?.errors,
    };
  }
  if (error instanceof Error) {
    return { message: error.message, status: 0 };
  }
  return { message: 'An unexpected error occurred.', status: 0 };
}
