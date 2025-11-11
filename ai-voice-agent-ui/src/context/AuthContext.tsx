import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import type { AuthResponse, AuthTokens, LoginPayload, SignupPayload, User } from '../api/auth';
import { getCurrentUser, login as loginRequest, signup as signupRequest } from '../api/auth';

type AuthContextValue = {
  user: User | null;
  tokens: AuthTokens | null;
  isLoading: boolean;
  error: string | null;
  login: (payload: LoginPayload) => Promise<void>;
  signup: (payload: SignupPayload) => Promise<void>;
  logout: () => void;
  clearError: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_KEY = 'ai-voice-agent.auth';

type StoredAuth = {
  tokens: AuthTokens;
  user: User;
};

function persistAuth(value: StoredAuth | null) {
  if (!value) {
    window.localStorage.removeItem(STORAGE_KEY);
  } else {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  }
}

function loadAuth(): StoredAuth | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredAuth;
  } catch (error) {
    console.warn('Failed to parse stored auth state', error);
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [tokens, setTokens] = useState<AuthTokens | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function bootstrap() {
      const stored = loadAuth();
      if (!stored) {
        setIsLoading(false);
        return;
      }

      setTokens(stored.tokens);

      try {
        const freshUser = await getCurrentUser(stored.tokens.access_token);
        setUser(freshUser);
        persistAuth({ user: freshUser, tokens: stored.tokens });
      } catch (err) {
        console.warn('Failed to restore session', err);
        persistAuth(null);
        setTokens(null);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }

    void bootstrap();
  }, []);

  const handleAuthSuccess = useCallback((response: AuthResponse) => {
    setUser(response.user);
    setTokens(response.tokens);
    persistAuth({ user: response.user, tokens: response.tokens });
    setError(null);
  }, []);

  const login = useCallback(
    async (payload: LoginPayload) => {
      setIsLoading(true);
      try {
        const response = await loginRequest(payload);
        handleAuthSuccess(response);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to sign in');
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [handleAuthSuccess],
  );

  const signup = useCallback(
    async (payload: SignupPayload) => {
      setIsLoading(true);
      try {
        const response = await signupRequest(payload);
        handleAuthSuccess(response);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to create account');
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [handleAuthSuccess],
  );

  const logout = useCallback(() => {
    setUser(null);
    setTokens(null);
    persistAuth(null);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      tokens,
      isLoading,
      error,
      login,
      signup,
      logout,
      clearError,
    }),
    [user, tokens, isLoading, error, login, signup, logout, clearError],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
