"use client";

import { useEffect, useMemo, useState } from "react";
import { useOrders } from "@/contexts/order-context";
import type { Order } from "@/types/order";
import { LoadingDots } from "@/components/ui/loading-dots";

type Period = "monthly" | "yearly";

const currencyFormatter = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
const dateFormatter = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" });
const monthFormatter = new Intl.DateTimeFormat("id-ID", { month: "long" });

function orderDate(order: Order) {
  return new Date(order.created_at);
}

function periodLabel(period: Period, month: number, year: number) {
  return period === "monthly" ? `${monthFormatter.format(new Date(year, month, 1))} ${year}` : `Tahun ${year}`;
}

function escapeCsv(value: string | number) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

function exportCsv(orders: Order[], label: string) {
  const header = ["Kode Pesanan", "Pelanggan", "Email", "Produk", "Tanggal", "Status", "Status Pembayaran", "Total"];
  const rows = orders.map((order) => [
    order.order_code,
    order.customer_name || order.recipient_name,
    order.customer_email || "",
    order.items.map((item) => `${item.product_name} x${item.quantity}`).join("; "),
    dateFormatter.format(orderDate(order)),
    order.status,
    order.payment_status === "paid" ? "Sudah dibayar" : "Belum dibayar",
    order.total_amount,
  ]);
  const csv = [header, ...rows].map((row) => row.map((value) => escapeCsv(value)).join(",")).join("\r\n");
  const blob = new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `laporan-${label.toLowerCase().replaceAll(" ", "-")}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}

function statusLabel(status: string) {
  const labels: Record<string, string> = { pending: "Menunggu", paid: "Sudah dibayar", confirmed: "Dikonfirmasi", processing: "Diproses", printing: "Dicetak", shipping: "Dikirim", completed: "Selesai", cancelled: "Dibatalkan" };
  return labels[status] ?? status;
}

export default function AdminReportsPage() {
  const { adminOrders, isLoading, error, loadAdminOrders } = useOrders();
  const currentDate = new Date();
  const [period, setPeriod] = useState<Period>("monthly");
  const [month, setMonth] = useState(currentDate.getMonth());
  const [year, setYear] = useState(currentDate.getFullYear());
  const [status, setStatus] = useState("all");

  useEffect(() => {
    void loadAdminOrders();
  }, [loadAdminOrders]);

  const filteredOrders = useMemo(() => adminOrders.filter((order) => {
    const date = orderDate(order);
    return date.getFullYear() === year && (period === "yearly" || date.getMonth() === month) && (status === "all" || order.status === status);
  }), [adminOrders, month, period, status, year]);

  const summary = useMemo(() => {
    const paidOrders = filteredOrders.filter((order) => order.payment_status === "paid");
    return {
      orders: filteredOrders.length,
      paid: paidOrders.length,
      revenue: paidOrders.reduce((total, order) => total + order.total_amount, 0),
      products: filteredOrders.reduce((total, order) => total + order.items.reduce((itemTotal, item) => itemTotal + item.quantity, 0), 0),
    };
  }, [filteredOrders]);

  const label = periodLabel(period, month, year);

  return (
    <section className="mx-auto max-w-7xl">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#147396]">Admin</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.03em] text-[#17201d] sm:text-4xl">Laporan penjualan</h1>
          <p className="mt-2 text-sm leading-6 text-[#68736d]">Lihat ringkasan pesanan dan export laporan berdasarkan periode.</p>
        </div>
        <button type="button" disabled={!filteredOrders.length} onClick={() => exportCsv(filteredOrders, label)} className="min-h-11 rounded-xl bg-[#147396] px-5 text-sm font-bold text-white transition hover:bg-[#0f617d] disabled:cursor-not-allowed disabled:opacity-50">Export CSV</button>
      </div>

      <div className="mt-7 grid gap-3 rounded-2xl border border-[#d9ded2] bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="grid gap-1.5 text-xs font-semibold text-[#68736d]">Periode laporan<select value={period} onChange={(event) => setPeriod(event.target.value as Period)} className="min-h-10 rounded-xl border border-[#d9ded2] bg-white px-3 text-sm font-medium text-[#17201d] outline-none focus:border-[#147396]"><option value="monthly">Bulanan</option><option value="yearly">Tahunan</option></select></label>
        {period === "monthly" && <label className="grid gap-1.5 text-xs font-semibold text-[#68736d]">Bulan<select value={month} onChange={(event) => setMonth(Number(event.target.value))} className="min-h-10 rounded-xl border border-[#d9ded2] bg-white px-3 text-sm font-medium text-[#17201d] outline-none focus:border-[#147396]">{Array.from({ length: 12 }, (_, index) => <option key={index} value={index}>{monthFormatter.format(new Date(2000, index, 1))}</option>)}</select></label>}
        <label className="grid gap-1.5 text-xs font-semibold text-[#68736d]">Tahun<select value={year} onChange={(event) => setYear(Number(event.target.value))} className="min-h-10 rounded-xl border border-[#d9ded2] bg-white px-3 text-sm font-medium text-[#17201d] outline-none focus:border-[#147396]">{Array.from({ length: 5 }, (_, index) => { const optionYear = currentDate.getFullYear() - index; return <option key={optionYear} value={optionYear}>{optionYear}</option>; })}</select></label>
        <label className="grid gap-1.5 text-xs font-semibold text-[#68736d]">Status pesanan<select value={status} onChange={(event) => setStatus(event.target.value)} className="min-h-10 rounded-xl border border-[#d9ded2] bg-white px-3 text-sm font-medium text-[#17201d] outline-none focus:border-[#147396]"><option value="all">Semua status</option>{["paid", "confirmed", "processing", "printing", "shipping", "completed", "cancelled"].map((value) => <option key={value} value={value}>{statusLabel(value)}</option>)}</select></label>
      </div>

      <div className="mt-4 rounded-xl bg-[#edf7f3] px-4 py-3 text-sm font-semibold text-[#27775f]">Periode aktif: {label}</div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[["Total pesanan", summary.orders.toString()], ["Pesanan dibayar", summary.paid.toString()], ["Produk terjual", summary.products.toString()], ["Total pendapatan", currencyFormatter.format(summary.revenue)]].map(([title, value]) => <div key={title} className="rounded-2xl border border-[#d9ded2] bg-[#147396] p-5 text-white"><p className="text-xs font-semibold uppercase tracking-[0.12em] text-white/70">{title}</p><p className="mt-2 text-xl font-extrabold">{value}</p></div>)}
      </div>

      <div className="mt-6 rounded-2xl border border-[#d9ded2] bg-white p-5 sm:p-6">
        <div className="mb-5"><h2 className="text-lg font-extrabold text-[#17201d]">Rincian laporan</h2><p className="mt-1 text-sm text-[#68736d]">{filteredOrders.length} pesanan ditemukan</p></div>
        {isLoading ? <p className="py-10 text-center text-sm text-[#68736d]">Memuat laporan...</p> : error && adminOrders.length === 0 ? <p className="rounded-xl bg-[#f5eded] px-4 py-3 text-sm text-[#7d0a30]">{error}</p> : <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="border-b border-[#d9ded2] text-xs uppercase tracking-wide text-[#87928b]"><tr><th className="pb-3 pr-4 font-semibold">Pesanan</th><th className="pb-3 pr-4 font-semibold">Pelanggan</th><th className="pb-3 pr-4 font-semibold">Tanggal</th><th className="pb-3 pr-4 font-semibold">Status</th><th className="pb-3 text-right font-semibold">Total</th></tr></thead><tbody className="divide-y divide-[#eef0e9]">{filteredOrders.map((order) => <tr key={order.id}><td className="py-4 pr-4 font-bold text-[#17201d]">{order.order_code}</td><td className="py-4 pr-4 text-[#68736d]">{order.customer_name || order.recipient_name}</td><td className="whitespace-nowrap py-4 pr-4 text-[#68736d]">{dateFormatter.format(orderDate(order))}</td><td className="py-4 pr-4"><span className="rounded-lg bg-[#147396]/10 px-2.5 py-1 text-xs font-bold text-[#147396]">{statusLabel(order.status)}</span></td><td className="whitespace-nowrap py-4 text-right font-bold text-[#17201d]">{currencyFormatter.format(order.total_amount)}</td></tr>)}{!filteredOrders.length && <tr><td colSpan={5} className="py-12 text-center text-sm text-[#87928b]">Belum ada pesanan pada periode ini.</td></tr>}</tbody></table></div>}
      </div>
    </section>
  );
}
