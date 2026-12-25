"use client";

import { isAxiosError } from "axios";
import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { apiClient } from "@/lib/api";
import type {
  Product,
  ProductContextValue,
  ProductInput,
} from "@/types/product";

type ProductResponse = {
  status?: number | string;
  message?: string;
  data?: Product;
};

type ProductListResponse = {
  status?: number | string;
  message?: string;
  data?: Product[];
};

export const ProductContext = createContext<ProductContextValue | null>(null);

function responseMessage(cause: unknown, fallback: string) {
  if (isAxiosError<ProductResponse | ProductListResponse>(cause)) {
    return cause.response?.data?.message ?? fallback;
  }
  return fallback;
}

export function ProductProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiClient.get<ProductListResponse>("/products");
      setProducts(response.data.data ?? []);
    } catch (cause) {
      setError(responseMessage(cause, "Gagal memuat daftar produk."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createProduct = useCallback(async (input: ProductInput) => {
    setIsSubmitting(true);
    setError(null);
    try {
      const response = await apiClient.post<ProductResponse>("/products", input);
      const product = response.data.data;
      if (!product) throw new Error("Data produk tidak ditemukan.");
      setProducts((current) => [product, ...current]);
      return product;
    } catch (cause) {
      setError(responseMessage(cause, "Gagal menambahkan produk."));
      return null;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const updateProduct = useCallback(
    async (id: string, input: ProductInput) => {
      setIsSubmitting(true);
      setError(null);
      try {
        const response = await apiClient.put<ProductResponse>(
          `/products/${id}`,
          input,
        );
        const product = response.data.data;
        if (!product) throw new Error("Data produk tidak ditemukan.");
        setProducts((current) =>
          current.map((item) => (item.id === id ? product : item)),
        );
        return product;
      } catch (cause) {
        setError(responseMessage(cause, "Gagal memperbarui produk."));
        return null;
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  const deleteProduct = useCallback(async (id: string) => {
    setIsSubmitting(true);
    setError(null);
    try {
      await apiClient.delete(`/products/${id}`);
      setProducts((current) => current.filter((item) => item.id !== id));
      return true;
    } catch (cause) {
      setError(responseMessage(cause, "Gagal menghapus produk."));
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const value: ProductContextValue = {
    products,
    isLoading,
    isSubmitting,
    error,
    loadProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    clearError,
  };

  return (
    <ProductContext.Provider value={value}>{children}</ProductContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error("useProducts harus digunakan di dalam ProductProvider.");
  }
  return context;
}
