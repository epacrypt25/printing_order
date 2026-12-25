"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useOrders } from "@/contexts/order-context";
import type { Order } from "@/types/order";
import { LoadingDots } from "@/components/ui/loading-dots";

function statusLabel(status: string) {
  return ({ pending: "Menunggu konfirmasi", paid: "Sudah dibayar", confirmed: "Dikonfirmasi", processing: "Sedang diproses", printing: "Sedang dicetak", shipping: "Sedang dikirim", completed: "Selesai", cancelled: "Dibatalkan" }[status] ?? status);
}

function statusClass(status: string) {
  if (status === "completed") return "bg-[#3f8f5f]/15 text-[#2d7046]";
  if (status === "cancelled") return "bg-[#f5eded] text-[#7d0a30]";
  return "bg-[#147396]/10 text-[#147396]";
}

function currency(value: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const orderID = params.id;
  const { orders, getOrder, loadOrders, error } = useOrders();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      const loadedOrders = await loadOrders();
      const result = await getOrder(orderID);
      if (active) {
        setOrder(result ?? loadedOrders.find((item) => item.id === orderID) ?? null);
        setLoading(false);
      }
    };
    if (orderID) void load();
    return () => { active = false; };
  }, [getOrder, loadOrders, orderID]);

  const navigation = useMemo(() => {
    const index = orders.findIndex((item) => item.id === orderID);
    return { previous: index >= 0 ? orders[index + 1] : undefined, next: index > 0 ? orders[index - 1] : undefined };
  }, [orderID, orders]);

  if (loading) return <div className="grid min-h-64 place-items-center text-[#147396]"><LoadingDots label="Memuat detail pesanan" /></div>;

  if (!order) {
    return <section className="mx-auto max-w-4xl"><div className="rounded-2xl border border-[#f0d8df] bg-[#f5eded] px-6 py-10 text-center text-sm text-[#7d0a30]">{error || "Pesanan tidak ditemukan."}</div><Link className="mt-5 inline-flex text-sm font-semibold text-[#147396] hover:underline" href="/dashboard">← Kembali ke dashboard</Link></section>;
  }

  return (
    <section className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#147396]">Detail pesanan</p><h1 className="mt-2 text-3xl font-extrabold tracking-[-0.03em] text-[#17201d]">{order.order_code}</h1></div><Link className="rounded-xl border border-[#d9ded2] px-4 py-2.5 text-sm font-semibold text-[#147396] hover:border-[#147396]" href="/dashboard">Kembali</Link></div>
      <div className="mt-7 rounded-2xl border border-[#e5e9e2] bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eef0e9] pb-5"><div><p className="text-sm text-[#68736d]">Tanggal pesanan</p><p className="mt-1 font-semibold text-[#17201d]">{new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(new Date(order.created_at))}</p></div><span className={`rounded-lg px-3 py-1.5 text-xs font-bold ${statusClass(order.status)}`}>{statusLabel(order.status)}</span></div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2"><div><p className="text-xs font-bold uppercase tracking-wide text-[#87928b]">Penerima</p><p className="mt-2 font-semibold text-[#17201d]">{order.recipient_name}</p><p className="mt-1 text-sm text-[#68736d]">{order.recipient_phone}</p></div><div><p className="text-xs font-bold uppercase tracking-wide text-[#87928b]">Alamat pengiriman</p><p className="mt-2 text-sm leading-6 text-[#17201d]">{order.shipping_address}</p></div></div>
        <div className="mt-7 rounded-xl border border-[#e5e9e2] p-4"><h2 className="font-bold text-[#17201d]">Produk pesanan</h2><div className="mt-3 divide-y divide-[#eef0e9]">{order.items.map((item) => <div key={item.id} className="py-3 first:pt-0 last:pb-0"><div className="flex justify-between gap-4 text-sm"><span className="font-semibold">{item.product_name} × {item.quantity}</span><span className="font-bold text-[#147396]">{currency(item.subtotal)}</span></div>{item.specifications && <div className="mt-2 flex flex-wrap gap-2">{Object.entries(item.specifications).map(([key, value]) => <span key={key} className="rounded-md bg-[#f8faf7] px-2 py-1 text-xs text-[#68736d]"><strong>{key}:</strong> {String(value)}</span>)}</div>}</div>)}</div></div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2"><div><p className="text-sm text-[#68736d]">File desain</p>{order.files.map((file) => <a key={file.id} href={file.file_url} target="_blank" rel="noreferrer" className="mt-1 block text-sm font-semibold text-[#147396] hover:underline">{file.file_name}</a>)}</div><div className="text-left sm:text-right"><p className="text-sm text-[#68736d]">Total pesanan</p><p className="mt-1 text-2xl font-extrabold text-[#147396]">{currency(order.total_amount)}</p></div></div>
        {order.notes && <p className="mt-5 rounded-lg bg-[#fff8e8] px-4 py-3 text-sm text-[#8a6910]">Catatan: {order.notes}</p>}
      </div>
      <div className="mt-5 flex items-center justify-between gap-3">{navigation.previous ? <Link className="rounded-xl border border-[#d9ded2] px-4 py-2.5 text-sm font-semibold text-[#147396] hover:border-[#147396]" href={`/dashboard/orders/${navigation.previous.id}`}>← Sebelumnya</Link> : <span />}{navigation.next ? <Link className="rounded-xl border border-[#d9ded2] px-4 py-2.5 text-sm font-semibold text-[#147396] hover:border-[#147396]" href={`/dashboard/orders/${navigation.next.id}`}>Berikutnya →</Link> : <span />}</div>
    </section>
  );
}
