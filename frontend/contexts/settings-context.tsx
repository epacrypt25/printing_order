"use client";

import { isAxiosError } from "axios";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { apiClient } from "@/lib/api";
import type { AppSettings, SettingsContextValue, SettingsUpdateInput } from "@/types/settings";

type SettingsResponse = { message?: string; data?: AppSettings };

export const SettingsContext = createContext<SettingsContextValue | null>(null);

function responseMessage(error: unknown, fallback: string) {
  if (isAxiosError<SettingsResponse>(error)) return error.response?.data?.message ?? fallback;
  return fallback;
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.get<SettingsResponse>("/admin/settings");
      const item = response.data.data ?? null;
      setSettings(item);
      return item;
    } catch (cause) {
      setError(responseMessage(cause, "Gagal memuat pengaturan."));
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateSettings = useCallback(async (input: SettingsUpdateInput) => {
    setIsSaving(true);
    setError(null);
    try {
      const response = await apiClient.put<SettingsResponse>("/admin/settings", input);
      const item = response.data.data ?? null;
      setSettings(item);
      return item;
    } catch (cause) {
      setError(responseMessage(cause, "Gagal menyimpan pengaturan."));
      return null;
    } finally {
      setIsSaving(false);
    }
  }, []);

  return <SettingsContext.Provider value={{ settings, isLoading, isSaving, error, loadSettings, updateSettings }}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) throw new Error("useSettings harus digunakan di dalam SettingsProvider.");
  return context;
}
