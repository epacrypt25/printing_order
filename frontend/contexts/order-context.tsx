"use client";

import { isAxiosError } from "axios";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { apiClient } from "@/lib/api";
import type { Order, OrderContextValue } from "@/types/order";

type OrderResponse = { message?: string; data?: Order };
type OrderListResponse = { message?: string; data?: Order[] };

export const OrderContext = createContext<OrderContextValue | null>(null);

function responseMessage(error: unknown, fallback: string) {
  if (isAxiosError<OrderResponse | OrderListResponse>(error)) {
    return error.response?.data?.message ?? fallback;
  }
  return fallback;
}

export function OrderProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [adminOrders, setAdminOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.get<OrderListResponse>("/orders");
      const loadedOrders = response.data.data ?? [];
      setOrders(loadedOrders);
      return loadedOrders;
    } catch (cause) {
      setError(responseMessage(cause, "Gagal memuat pesanan."));
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createOrder = useCallback(async (data: FormData) => {
    setIsSubmitting(true);
    setError(null);
    try {
      const response = await apiClient.post<OrderResponse>("/orders", data);
      const order = response.data.data;
      if (!order) throw new Error("Data pesanan tidak ditemukan.");
      setOrders((current) => [order, ...current]);
      return order;
    } catch (cause) {
      setError(responseMessage(cause, "Gagal membuat pesanan."));
      return null;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const getOrder = useCallback(async (id: string) => {
    setError(null);
    try {
      const response = await apiClient.get<OrderResponse>(`/orders/${id}`);
      return response.data.data ?? null;
    } catch (cause) {
      setError(responseMessage(cause, "Gagal memuat detail pesanan."));
      return null;
    }
  }, []);

  const loadAdminOrders = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.get<OrderListResponse>("/admin/orders");
      setAdminOrders(response.data.data ?? []);
    } catch (cause) {
      setError(responseMessage(cause, "Gagal memuat semua pesanan."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateOrderStatus = useCallback(async (id: string, status: string) => {
    setError(null);
    try {
      const response = await apiClient.patch<OrderResponse>(
        `/admin/orders/${id}/status`,
        { status },
      );
      const order = response.data.data;
      if (!order) throw new Error("Data pesanan tidak ditemukan.");
      setAdminOrders((current) =>
        current.map((item) => (item.id === id ? order : item)),
      );
      return order;
    } catch (cause) {
      setError(responseMessage(cause, "Gagal memperbarui status pesanan."));
      return null;
    }
  }, []);

  const value: OrderContextValue = {
    orders,
    adminOrders,
    isLoading,
    isSubmitting,
    error,
    loadOrders,
    getOrder,
    createOrder,
    loadAdminOrders,
    updateOrderStatus,
  };

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export function useOrders() {
  const context = useContext(OrderContext);
  if (!context) throw new Error("useOrders harus digunakan di dalam OrderProvider.");
  return context;
}
