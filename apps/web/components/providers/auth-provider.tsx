"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import {
  clearAuthSession,
  fetchMeApi,
  getStoredUser,
  getToken,
  logoutApi,
  saveAuthSession,
} from "@/lib/auth";
import type { AuthResponse, UserResponse } from "@/types/internship";

interface AuthContextValue {
  user: UserResponse | null;
  loading: boolean;
  isAuthenticated: boolean;
  setSession: (auth: AuthResponse) => void;
  setUser: (user: UserResponse | null) => void;
  refreshUser: () => Promise<UserResponse | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: 1,
          },
        },
      })
  );

  const [user, setUserState] = useState<UserResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    if (!getToken()) {
      setUserState(null);
      setLoading(false);
      return null;
    }
    try {
      const me = await fetchMeApi();
      setUserState(me);
      return me;
    } catch {
      clearAuthSession();
      setUserState(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      const cached = getStoredUser();
      if (cached) {
        setUserState(cached);
      }
      void refreshUser();
    }, 0);
    return () => clearTimeout(timer);
  }, [refreshUser]);

  const setSession = useCallback((auth: AuthResponse) => {
    saveAuthSession(auth);
    setUserState(auth.user);
    setLoading(false);
  }, []);

  const logout = useCallback(async () => {
    await logoutApi();
    setUserState(null);
    queryClient.clear();
  }, [queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider
        value={{
          user,
          loading,
          isAuthenticated: Boolean(user),
          setSession,
          setUser: setUserState,
          refreshUser,
          logout,
        }}
      >
        {children}
      </AuthContext.Provider>
    </QueryClientProvider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AppProviders");
  }
  return ctx;
}
