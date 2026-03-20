/**
 * Token Store
 *
 * Manages access and refresh tokens securely.
 * Access token: sessionStorage (cleared on tab close)
 * Refresh token: httpOnly cookie in production (simulated via localStorage)
 *
 * In a true production system:
 * - Access token: memory only (no XSS risk)
 * - Refresh token: httpOnly, SameSite=Strict, Secure cookie set by server
 * - This implementation uses sessionStorage + localStorage for demo purposes
 */

const AT_KEY = 'tf_at';
const RT_KEY = 'tf_rt';
const USER_KEY = 'tf_user';

function safeStorage(type: 'session' | 'local'): Storage | null {
  try {
    const s = type === 'session' ? sessionStorage : localStorage;
    s.setItem('__test', '1');
    s.removeItem('__test');
    return s;
  } catch {
    return null;
  }
}

export const TokenStore = {
  getAccessToken(): string | null {
    return safeStorage('session')?.getItem(AT_KEY) ?? null;
  },

  getRefreshToken(): string | null {
    return safeStorage('local')?.getItem(RT_KEY) ?? null;
  },

  setTokens(accessToken: string, refreshToken: string): void {
    safeStorage('session')?.setItem(AT_KEY, accessToken);
    safeStorage('local')?.setItem(RT_KEY, refreshToken);
  },

  clearTokens(): void {
    safeStorage('session')?.removeItem(AT_KEY);
    safeStorage('local')?.removeItem(RT_KEY);
    safeStorage('local')?.removeItem(USER_KEY);
  },

  setUser(user: object): void {
    try {
      safeStorage('local')?.setItem(USER_KEY, JSON.stringify(user));
    } catch {}
  },

  getUser<T>(): T | null {
    try {
      const raw = safeStorage('local')?.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  },

  hasTokens(): boolean {
    return !!(this.getAccessToken() || this.getRefreshToken());
  },
};
