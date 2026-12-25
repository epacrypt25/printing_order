"use client";

import { useEffect, useMemo, useState } from "react";
import { useOrders } from "@/contexts/order-context";
import type { Order } from "@/types/order";
import { LoadingDots } from "@/components/ui/loading-dots";

const statusOptions = [
  { value: "pending", label: "Menunggu" },
  { value: "paid", label: "Sudah dibayar" },
  { value: "confirmed", label: "Dikonfirmasi" },
  { value: "processing", label: "Diproses" },
  { value: "printing", label: "Dicetak" },
  { value: "shipping", label: "Dikirim" },
  { value: "completed", label: "Selesai" },
  { value: "cancelled", label: "Dibatalkan" },
] as const;

const statusLabels = Object.fromEntries(
  statusOptions.map((option) => [option.value, option.label]),
);

const currencyFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

function statusClass(status: string) {
  if (status === "completed") return "bg-[#3f8f5f]/15 text-[#2d7046]";
  if (status === "cancelled") return "bg-[#f5eded] text-[#7d0a30]";
  return "bg-[#147396]/10 text-[#147396]";
}

export function AdminOrdersTable({ limit }: { limit?: number }) {
  const {
    adminOrders,
    isLoading,
    error,
    loadAdminOrders,
    updateOrderStatus,
  } = useOrders();
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateOrder, setDateOrder] = useState<"newest" | "oldest">("newest");
  const [updatingID, setUpdatingID] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    void loadAdminOrders();
  }, [loadAdminOrders]);

  const filteredOrders = useMemo(() => {
    const matching = [...adminOrders]
      .filter((order) => statusFilter === "all" || order.status === statusFilter)
      .sort((a, b) => {
        const difference =
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        return dateOrder === "newest" ? -difference : difference;
      });
    return typeof limit === "number" ? matching.slice(0, limit) : matching;
  }, [adminOrders, dateOrder, limit, statusFilter]);

  const changeStatus = async (order: Order, status: string) => {
    if (status === order.status) return;
    setUpdatingID(order.id);
    await updateOrderStatus(order.id, status);
    setUpdatingID(null);
  };

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <p className="text-sm text-[#68736d]">
          Menampilkan {filteredOrders.length} dari {adminOrders.length} pesanan
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1.5 text-xs font-semibold text-[#68736d]">
            Urutkan tanggal
            <select value={dateOrder} onChange={(event) => setDateOrder(event.target.value as "newest" | "oldest")} className="min-h-10 rounded-xl border border-[#d9ded2] bg-white px-3 text-sm font-medium text-[#17201d] outline-none focus:border-[#147396]">
              <option value="newest">Terbaru</option>
              <option value="oldest">Terlama</option>
            </select>
          </label>
          <label className="grid gap-1.5 text-xs font-semibold text-[#68736d]">
            Status pesanan
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="min-h-10 rounded-xl border border-[#d9ded2] bg-white px-3 text-sm font-medium text-[#17201d] outline-none focus:border-[#147396]">
              <option value="all">Semua status</option>
              {statusOptions.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
            </select>
          </label>
        </div>
      </div>

      {isLoading ? (
        <div className="px-5 py-12 text-center text-[#147396]"><LoadingDots label="Memuat pesanan" /></div>
      ) : error && adminOrders.length === 0 ? (
        <div className="rounded-xl bg-[#f5eded] px-5 py-4 text-sm text-[#7d0a30]">{error}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="border-b border-[#d9ded2] text-xs uppercase tracking-wide text-[#87928b]">
              <tr><th className="pb-3 pr-4 font-semibold">Pesanan</th><th className="pb-3 pr-4 font-semibold">Pelanggan</th><th className="pb-3 pr-4 font-semibold">Produk</th><th className="pb-3 pr-4 font-semibold">Tanggal</th><th className="pb-3 pr-4 font-semibold">Status order</th><th className="pb-3 pr-4 font-semibold">Pembayaran</th><th className="pb-3 pr-4 text-right font-semibold">Total</th><th className="pb-3 text-right font-semibold">Aksi</th></tr>
            </thead>
            <tbody className="divide-y divide-[#eef0e9]">
              {filteredOrders.map((order) => (
                <tr key={order.id}>
                  <td className="py-4 pr-4 font-semibold text-[#17201d]">{order.order_code}</td>
                  <td className="py-4 pr-4 text-[#68736d]"><p className="font-medium text-[#17201d]">{order.customer_name || order.recipient_name}</p><p className="text-xs">{order.customer_email}</p></td>
                  <td className="py-4 pr-4 text-[#68736d]">{order.items.map((item) => item.product_name).join(", ")}</td>
                  <td className="whitespace-nowrap py-4 pr-4 text-[#68736d]">{new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(new Date(order.created_at))}</td>
                  <td className="py-4 pr-4">
                    <select disabled={updatingID === order.id} value={order.status} onChange={(event) => void changeStatus(order, event.target.value)} className={`rounded-lg border-0 px-2.5 py-1.5 text-xs font-bold outline-none ${statusClass(order.status)}`}>
                      {statusOptions.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
                    </select>
                    <span className="sr-only">{statusLabels[order.status] ?? order.status}</span>
                  </td>
                  <td className="py-4 pr-4"><span className={`rounded-lg px-2.5 py-1 text-xs font-bold ${order.payment_status === "paid" ? "bg-[#edf7f3] text-[#27775f]" : "bg-[#fff8e8] text-[#8a6910]"}`}>{order.payment_status === "paid" ? "Sudah dibayar" : "Belum dibayar"}</span></td>
                  <td className="whitespace-nowrap py-4 pr-4 text-right font-semibold text-[#17201d]">{currencyFormatter.format(order.total_amount)}</td>
                  <td className="py-4 text-right"><button type="button" onClick={() => setSelectedOrder(order)} className="rounded-lg border border-[#d9ded2] px-3 py-2 text-xs font-bold text-[#147396] transition hover:border-[#147396] hover:bg-[#147396]/5">Detail</button></td>
                </tr>
              ))}
              {filteredOrders.length === 0 && <tr><td className="py-10 text-center text-sm text-[#87928b]" colSpan={8}>Belum ada pesanan.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {selectedOrder && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[#17201d]/45 p-4" role="dialog" aria-modal="true" aria-labelledby="order-detail-title">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#147396]">Detail pesanan</p>
                <h2 id="order-detail-title" className="mt-1 text-2xl font-extrabold text-[#17201d]">{selectedOrder.order_code}</h2>
              </div>
              <button type="button" onClick={() => setSelectedOrder(null)} className="grid size-9 place-items-center rounded-lg border border-[#d9ded2] text-xl text-[#68736d] hover:border-[#147396] hover:text-[#147396]" aria-label="Tutup detail">×</button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-[#f8faf7] p-4"><p className="text-xs font-semibold uppercase text-[#87928b]">Pelanggan</p><p className="mt-1 font-bold text-[#17201d]">{selectedOrder.customer_name || selectedOrder.recipient_name}</p><p className="mt-1 text-sm text-[#68736d]">{selectedOrder.customer_email}</p></div>
              <div className="rounded-xl bg-[#f8faf7] p-4"><p className="text-xs font-semibold uppercase text-[#87928b]">Penerima</p><p className="mt-1 font-bold text-[#17201d]">{selectedOrder.recipient_name}</p><p className="mt-1 text-sm text-[#68736d]">{selectedOrder.recipient_phone}</p></div>
            </div>

            <div className="mt-5 rounded-xl border border-[#e5e9e2] p-4">
              <h3 className="font-bold text-[#17201d]">Produk dipesan</h3>
              <div className="mt-3 divide-y divide-[#eef0e9]">
                {selectedOrder.items.map((item) => (
                  <div key={item.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex justify-between gap-4 text-sm"><span className="font-semibold text-[#17201d]">{item.product_name} × {item.quantity}</span><span className="font-bold text-[#147396]">{currencyFormatter.format(item.subtotal)}</span></div>
                    {item.specifications && <div className="mt-2 flex flex-wrap gap-2">{Object.entries(item.specifications).map(([key, value]) => <span key={key} className="rounded-md bg-[#f8faf7] px-2 py-1 text-xs text-[#68736d]"><strong>{key}:</strong> {String(value)}</span>)}</div>}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div><p className="text-xs font-semibold uppercase text-[#87928b]">Alamat pengiriman</p><p className="mt-1 text-sm leading-6 text-[#17201d]">{selectedOrder.shipping_address}</p></div>
              <div><p className="text-xs font-semibold uppercase text-[#87928b]">File desain</p>{selectedOrder.files.length ? <div className="mt-1 space-y-1">{selectedOrder.files.map((file) => <a key={file.id} href={file.file_url} target="_blank" rel="noreferrer" className="block truncate text-sm font-semibold text-[#147396] hover:underline">{file.file_name}</a>)}</div> : <p className="mt-1 text-sm text-[#68736d]">Tidak ada file.</p>}</div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-[#eef0e9] pt-4"><span className="font-bold text-[#17201d]">Total pesanan</span><span className="text-xl font-extrabold text-[#147396]">{currencyFormatter.format(selectedOrder.total_amount)}</span></div>
            {selectedOrder.notes && <p className="mt-3 rounded-lg bg-[#fff8e8] px-3 py-2 text-sm text-[#8a6910]">Catatan: {selectedOrder.notes}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
