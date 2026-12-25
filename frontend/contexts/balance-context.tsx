"use client";

import { isAxiosError } from "axios";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { apiClient } from "@/lib/api";
import type { Balance, BalanceContextValue, TopUp } from "@/types/balance";

type BalanceResponse = { message?: string; data?: Balance };
type TopUpResponse = { message?: string; data?: TopUp };
type TopUpListResponse = { message?: string; data?: TopUp[] };
type PaymentMethodsResponse = { message?: string; data?: { dana_number?: string } };

export const BalanceContext = createContext<BalanceContextValue | null>(null);

function responseMessage(error: unknown, fallback: string) {
  if (isAxiosError<BalanceResponse | TopUpResponse | TopUpListResponse>(error)) {
    return error.response?.data?.message ?? fallback;
  }
  return fallback;
}

export function BalanceProvider({ children }: { children: ReactNode }) {
  const [balance, setBalance] = useState<Balance | null>(null);
  const [topUps, setTopUps] = useState<TopUp[]>([]);
  const [adminTopUps, setAdminTopUps] = useState<TopUp[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [danaNumber, setDanaNumber] = useState("");

  const loadBalance = useCallback(async () => {
    try {
      const response = await apiClient.get<BalanceResponse>("/balance/me");
      setBalance(response.data.data ?? null);
    } catch (cause) {
      setError(responseMessage(cause, "Gagal memuat saldo."));
    }
  }, []);

  const loadTopUps = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.get<TopUpListResponse>("/balance/topups");
      setTopUps(response.data.data ?? []);
    } catch (cause) {
      setError(responseMessage(cause, "Gagal memuat riwayat top up."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadPaymentMethods = useCallback(async () => {
    try {
      const response = await apiClient.get<PaymentMethodsResponse>("/balance/payment-methods");
      setDanaNumber(response.data.data?.dana_number ?? "");
    } catch (cause) {
      setError(responseMessage(cause, "Gagal memuat metode pembayaran."));
    }
  }, []);

  const createTopUp = useCallback(async (data: FormData) => {
    setIsSubmitting(true);
    setError(null);
    try {
      const response = await apiClient.post<TopUpResponse>("/balance/topups", data);
      const topUp = response.data.data;
      if (!topUp) throw new Error("Data top up tidak ditemukan.");
      setTopUps((current) => [topUp, ...current]);
      return topUp;
    } catch (cause) {
      setError(responseMessage(cause, "Gagal mengirim top up."));
      return null;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const loadAdminTopUps = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.get<TopUpListResponse>("/admin/balance/topups");
      setAdminTopUps(response.data.data ?? []);
    } catch (cause) {
      setError(responseMessage(cause, "Gagal memuat daftar top up admin."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const approveTopUp = useCallback(async (id: string) => {
    try {
      await apiClient.patch(`/admin/balance/topups/${id}/approve`);
      await loadAdminTopUps();
      return true;
    } catch (cause) {
      setError(responseMessage(cause, "Gagal menyetujui top up."));
      return false;
    }
  }, [loadAdminTopUps]);

  const rejectTopUp = useCallback(async (id: string, reason = "Bukti pembayaran tidak valid") => {
    try {
      await apiClient.patch(`/admin/balance/topups/${id}/reject`, { reason });
      await loadAdminTopUps();
      return true;
    } catch (cause) {
      setError(responseMessage(cause, "Gagal menolak top up."));
      return false;
    }
  }, [loadAdminTopUps]);

  const value: BalanceContextValue = {
    balance,
    topUps,
    adminTopUps,
    isLoading,
    isSubmitting,
    error,
    danaNumber,
    loadBalance,
    loadTopUps,
    loadPaymentMethods,
    createTopUp,
    loadAdminTopUps,
    approveTopUp,
    rejectTopUp,
  };

  return <BalanceContext.Provider value={value}>{children}</BalanceContext.Provider>;
}

export function useBalance() {
  const context = useContext(BalanceContext);
  if (!context) throw new Error("useBalance harus digunakan di dalam BalanceProvider.");
  return context;
}
