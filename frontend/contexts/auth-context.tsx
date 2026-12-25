"use client";

import { isAxiosError } from "axios";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { setupAuthInterceptors } from "@/lib/api";
import { authService } from "@/services/auth-service";
import type {
  AuthContextValue,
  AuthResponse,
  AuthUser,
  LoginInput,
} from "@/types/auth";

export const AuthContext = createContext<AuthContextValue | null>(null);

function responseMessage(cause: unknown, fallback: string) {
  if (isAxiosError<AuthResponse>(cause)) {
    return cause.response?.data?.message ?? fallback;
  }
  return fallback;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [welcomeName, setWelcomeName] = useState<string | null>(null);
  const [welcomePending, setWelcomePending] = useState(false);

  const loadCurrentUser = useCallback(async () => {
    try {
      const currentUser = await authService.currentUser();
      setUser(currentUser ?? null);
      return currentUser ?? null;
    } catch {
      setUser(null);
      setWelcomePending(false);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    setupAuthInterceptors();
    const handleSessionExpired = () => {
      setUser(null);
      setIsLoading(false);
    };
    window.addEventListener("auth:expired", handleSessionExpired);
    const timer = window.setTimeout(() => {
      void loadCurrentUser();
    }, 0);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("auth:expired", handleSessionExpired);
    };
  }, [loadCurrentUser]);

  const login = useCallback(async (input: LoginInput) => {
    setIsSubmitting(true);
    setError(null);
    try {
      const authenticatedUser = await authService.login(input);
      setUser(authenticatedUser);
      const name = authenticatedUser.username || authenticatedUser.email;
      setWelcomeName(name);
      setWelcomePending(true);
      window.sessionStorage.setItem("dashboard-welcome-name", name);
      return authenticatedUser;
    } catch (cause) {
      setError(
        responseMessage(cause, "Login gagal. Periksa email dan password."),
      );
      return null;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
      setWelcomeName(null);
      setWelcomePending(false);
    }
  }, []);

  const dismissWelcome = useCallback(() => {
    setWelcomeName(null);
    setWelcomePending(false);
    window.sessionStorage.removeItem("dashboard-welcome-name");
  }, []);

  const value: AuthContextValue = {
    user,
    isLoading,
    isSubmitting,
    error,
    welcomeName,
    welcomePending,
    login,
    logout,
    dismissWelcome,
    loadCurrentUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider.");
  }
  return context;
}
