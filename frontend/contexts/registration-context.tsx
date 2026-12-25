"use client";

import { apiClient } from "@/lib/api";
import { isAxiosError } from "axios";
import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import type {
  RegistrationContextValue,
  RegistrationInput,
  RegistrationResponse,
} from "@/types/registration";

export const RegistrationContext =
  createContext<RegistrationContextValue | null>(null);

export function RegistrationProvider({ children }: { children: ReactNode }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const register = useCallback(async (input: RegistrationInput) => {
    setIsSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await apiClient.post<RegistrationResponse>(
        "/users/register",
        {
          username: input.username.trim(),
          email: input.email.trim(),
          password: input.password,
        },
      );

      setSuccess(
        response.data.message ?? "Registrasi berhasil. Silakan login.",
      );
      return true;
    } catch (cause) {
      const apiError = isAxiosError<RegistrationResponse>(cause)
        ? cause.response?.data?.message
        : null;

      setError(apiError ?? "Registrasi gagal. Silakan coba lagi.");
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const value: RegistrationContextValue = {
    isSubmitting,
    error,
    success,
    register,
  };

  return (
    <RegistrationContext.Provider value={value}>
      {children}
    </RegistrationContext.Provider>
  );
}

export function useRegistration() {
  const context = useContext(RegistrationContext);

  if (!context) {
    throw new Error(
      "useRegistration harus digunakan di dalam RegistrationProvider.",
    );
  }

  return context;
}
