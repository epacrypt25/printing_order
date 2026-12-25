"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useOrders } from "@/contexts/order-context";
import { LoadingDots } from "@/components/ui/loading-dots";

function statusStyle(status: string) {
  switch (status) {
    case "completed":
      return "bg-[#3f8f5f]/15 text-[#2d7046]";
    case "cancelled":
      return "bg-[#f5eded] text-[#7d0a30]";
    case "printing":
    case "shipping":
      return "bg-[#147396]/15 text-[#0f5d79]";
    default:
      return "bg-[#d6a52c]/15 text-[#8a6910]";
  }
}

function statusLabel(status: string) {
  return (
    {
      pending: "Menunggu konfirmasi",
      paid: "Sudah dibayar",
      confirmed: "Dikonfirmasi",
      processing: "Sedang diproses",
      printing: "Sedang dicetak",
      shipping: "Sedang dikirim",
      completed: "Selesai",
      cancelled: "Dibatalkan",
    }[status] ?? status
  );
}

export function OrderHistory() {
  const { orders, isLoading, error, loadOrders } = useOrders();

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  return (
    <section id="order-history" className="mt-8 scroll-mt-6">
      <h2 className="text-2xl font-extrabold tracking-[-0.03em] text-[#17201d] sm:text-3xl">
        Pesanan Anda
      </h2>
      {isLoading ? (
        <div className="mt-5 rounded-2xl border border-dashed border-[#d9ded2] px-5 py-12 text-center text-[#147396]">
          <LoadingDots label="Memuat pesanan" />
        </div>
      ) : error ? (
        <div className="mt-5 rounded-2xl border border-[#f0d8df] bg-[#f5eded] px-5 py-4 text-sm text-[#7d0a30]">
          {error}
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-[#d9ded2] px-5 py-12 text-center text-sm text-[#68736d]">
          Belum ada pesanan.
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-2xl border border-[#e5e9e2] bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-lg font-bold text-[#17201d] hover:text-[#147396]">
                      <Link href={`/dashboard/orders/${order.id}`}>
                      {order.items.map((item) => item.product_name).join(", ")}
                      </Link>
                    </h3>
                    <span
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${statusStyle(order.status)}`}
                    >
                      {statusLabel(order.status)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[#68736d]">
                    Nomor pesanan: <Link className="font-semibold text-[#147396] hover:underline" href={`/dashboard/orders/${order.id}`}>{order.order_code}</Link>
                  </p>
                  <p className="mt-1 text-xs text-[#87928b]">
                    {new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(new Date(order.created_at))}
                  </p>
                </div>
                <p className="text-lg font-extrabold text-[#147396]">
                  Rp {order.total_amount.toLocaleString("id-ID")}
                </p>
              </div>
              <div className="mt-4 flex flex-wrap gap-3 text-xs text-[#68736d]">
                <span>{order.items[0]?.quantity ?? 0} item</span>
                <span>•</span>
                <span>{order.files.length} file desain</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
