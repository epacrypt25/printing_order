"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api";

type AdminStats = {
  orders: number;
  users: number;
  products: number;
  revenue: number;
};

type AdminStatsResponse = { data?: AdminStats; message?: string };
type AdminListResponse<T> = { data?: T[] };
type AdminOrderSummary = {
  payment_status: string;
  total_amount: number;
};

const emptyStats: AdminStats = {
  orders: 0,
  users: 0,
  products: 0,
  revenue: 0,
};

const statDefinitions = [
  {
    href: "/admin/orders",
    label: "Pesanan",
    key: "orders" as const,
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 13h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
      />
    ),
  },
  {
    href: "/admin/users",
    label: "Pengguna",
    key: "users" as const,
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
      />
    ),
  },
  {
    href: "/admin/products",
    label: "Produk",
    key: "products" as const,
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"
      />
    ),
  },
  {
    href: "/admin/revenue",
    label: "Pendapatan",
    key: "revenue" as const,
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.25 18.75a60.072 60.072 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z"
      />
    ),
  },
];

export default function AdminStatsGrid() {
  const [stats, setStats] = useState<AdminStats>(emptyStats);

  useEffect(() => {
    let active = true;

    const loadFallbackStats = async () => {
      const [orders, users, products] = await Promise.allSettled([
        apiClient.get<AdminListResponse<AdminOrderSummary>>("/admin/orders"),
        apiClient.get<AdminListResponse<unknown>>("/users"),
        apiClient.get<AdminListResponse<unknown>>("/products"),
      ]);

      const orderItems = orders.status === "fulfilled" ? orders.value.data.data ?? [] : [];
      return {
        orders: orderItems.length,
        users: users.status === "fulfilled" ? users.value.data.data?.length ?? 0 : 0,
        products: products.status === "fulfilled" ? products.value.data.data?.length ?? 0 : 0,
        revenue: orderItems
          .filter((order) => order.payment_status === "paid")
          .reduce((total, order) => total + Number(order.total_amount || 0), 0),
      };
    };

    const loadStats = async () => {
      try {
        const response = await apiClient.get<AdminStatsResponse>("/admin/stats");
        const data = response.data.data;
        if (data) {
          if (active) {
            setStats({
              orders: data.orders ?? 0,
              users: data.users ?? 0,
              products: data.products ?? 0,
              revenue: data.revenue ?? 0,
            });
          }
          return;
        }
      } catch {
        // Gunakan endpoint data admin yang sudah tersedia sebagai fallback.
      }

      const fallbackStats = await loadFallbackStats();
      if (active) setStats(fallbackStats);
    };

    void loadStats();

    return () => {
      active = false;
    };
  }, []);

  const currencyFormatter = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {statDefinitions.map((item) => {
        const value =
          item.key === "revenue"
            ? currencyFormatter.format(stats.revenue)
            : new Intl.NumberFormat("id-ID").format(stats[item.key]);

        return (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center justify-between gap-4 rounded border border-[#d9ded2] bg-[#147396] px-5 py-8 transition hover:shadow-sm sm:px-6 sm:py-10"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white">
                {item.label}
              </p>
              <h2 className="mt-1 text-xl font-bold text-white">{value}</h2>
            </div>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="size-6 shrink-0 text-white"
              aria-hidden="true"
            >
              {item.icon}
            </svg>
          </Link>
        );
      })}
    </div>
  );
}
