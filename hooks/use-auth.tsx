'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { authApi } from '@/lib/api-services';
import { TokenStore } from '@/lib/token-store';
import { setForcedLogoutCallback } from '@/lib/api-client';
import type { User, LoginRequest, RegisterRequest } from '@/types';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: (reason?: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(() => {
    // Hydrate from storage (avoids flash on reload)
    // Only runs on client — no SSR mismatch because this is a 'use client' component
    if (typeof window === 'undefined') return null;
    return TokenStore.getUser<User>();
  });
  const [isLoading, setIsLoading] = useState(false);

  // Register the forced-logout callback with the API interceptor
  const logout = useCallback(
    async (reason?: string) => {
      setIsLoading(true);
      try {
        if (TokenStore.getAccessToken()) {
          await authApi.logout();
        }
      } catch {
        // Proceed regardless
      } finally {
        TokenStore.clearTokens();
        setUser(null);
        queryClient.clear();
        setIsLoading(false);
        if (reason === 'refresh_failed' || reason === 'no_refresh_token') {
          // Navigate to auth — handled by router guard in layout
          window.location.href = '/auth?reason=session_expired';
        }
      }
    },
    [queryClient],
  );

  useEffect(() => {
    setForcedLogoutCallback(logout);
  }, [logout]);

  const login = useCallback(async (data: LoginRequest) => {
    setIsLoading(true);
    try {
      const res = await authApi.login(data);
      TokenStore.setTokens(res.accessToken, res.refreshToken);
      TokenStore.setUser(res.user);
      setUser(res.user);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (data: RegisterRequest) => {
    setIsLoading(true);
    try {
      const res = await authApi.register(data);
      TokenStore.setTokens(res.accessToken, res.refreshToken);
      TokenStore.setUser(res.user);
      setUser(res.user);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: !!user,
      isLoading,
      login,
      register,
      logout,
    }),
    [user, isLoading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
