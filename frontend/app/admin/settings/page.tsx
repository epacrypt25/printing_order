"use client";

import { useEffect, useState } from "react";
import { useSettings } from "@/contexts/settings-context";
import type { SettingsUpdateInput } from "@/types/settings";

const defaultStatuses = ["pending", "paid", "confirmed", "processing", "printing", "shipping", "completed", "cancelled"];
const statusLabels: Record<string, string> = { pending: "Menunggu", paid: "Sudah dibayar", confirmed: "Dikonfirmasi", processing: "Diproses", printing: "Dicetak", shipping: "Dikirim", completed: "Selesai", cancelled: "Dibatalkan" };
const inputClass = "min-h-11 rounded-xl border border-[#d9ded2] bg-white px-3 text-sm text-[#17201d] outline-none transition focus:border-[#147396] focus:ring-2 focus:ring-[#147396]/10";

export default function AdminSettingsPage() {
  const { settings, isLoading, isSaving, error, loadSettings, updateSettings } = useSettings();
  const [form, setForm] = useState<SettingsUpdateInput>({ app_name: "Order Print", app_logo_url: "/logo.png", dana_number: "", operational_status: "open", shipping_cost: 0, order_statuses: defaultStatuses });
  const [newStatus, setNewStatus] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => { void loadSettings(); }, [loadSettings]);
  useEffect(() => {
    if (!settings) return;
    setForm({ app_name: settings.app_name, app_logo_url: settings.app_logo_url ?? "", dana_number: settings.dana_number ?? "", operational_status: settings.operational_status, shipping_cost: settings.shipping_cost, order_statuses: settings.order_statuses });
  }, [settings]);

  const updateField = <K extends keyof SettingsUpdateInput>(field: K, value: SettingsUpdateInput[K]) => {
    setSuccess("");
    setForm((current) => ({ ...current, [field]: value }));
  };
  const addStatus = () => {
    const value = newStatus.trim().toLowerCase().replaceAll(" ", "_");
    if (!value || form.order_statuses.includes(value)) return;
    updateField("order_statuses", [...form.order_statuses, value]);
    setNewStatus("");
  };
  const removeStatus = (status: string) => {
    if (form.order_statuses.length <= 1) return;
    updateField("order_statuses", form.order_statuses.filter((item) => item !== status));
  };
  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSuccess("");
    const saved = await updateSettings(form);
    if (saved) setSuccess("Pengaturan berhasil disimpan.");
  };

  return (
    <section className="mx-auto max-w-5xl">
      <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#147396]">Admin</p><h1 className="mt-2 text-3xl font-extrabold tracking-[-0.03em] text-[#17201d] sm:text-4xl">Pengaturan</h1><p className="mt-2 text-sm leading-6 text-[#68736d]">Atur identitas aplikasi, pembayaran, operasional, dan status pesanan.</p></div>
      <form onSubmit={save} className="mt-7 space-y-5">
        <section className="rounded-2xl border border-[#d9ded2] bg-white p-5 sm:p-7"><h2 className="text-lg font-extrabold text-[#17201d]">Profil aplikasi</h2><p className="mt-1 text-sm text-[#68736d]">Informasi yang digunakan pada tampilan aplikasi.</p><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="grid gap-1.5 text-xs font-semibold text-[#68736d]">Nama aplikasi<input required value={form.app_name} onChange={(event) => updateField("app_name", event.target.value)} className={inputClass} /></label><label className="grid gap-1.5 text-xs font-semibold text-[#68736d]">URL/logo aplikasi<input value={form.app_logo_url} onChange={(event) => updateField("app_logo_url", event.target.value)} placeholder="/logo.png" className={inputClass} /></label></div></section>
        <section className="rounded-2xl border border-[#d9ded2] bg-white p-5 sm:p-7"><h2 className="text-lg font-extrabold text-[#17201d]">Pembayaran dan operasional</h2><div className="mt-5 grid gap-4 sm:grid-cols-3"><label className="grid gap-1.5 text-xs font-semibold text-[#68736d]">Nomor DANA<input value={form.dana_number} onChange={(event) => updateField("dana_number", event.target.value)} placeholder="08xxxxxxxxxx" className={inputClass} /></label><label className="grid gap-1.5 text-xs font-semibold text-[#68736d]">Status operasional<select value={form.operational_status} onChange={(event) => updateField("operational_status", event.target.value as "open" | "closed")} className={inputClass}><option value="open">Buka</option><option value="closed">Tutup</option></select></label><label className="grid gap-1.5 text-xs font-semibold text-[#68736d]">Biaya pengiriman<input min="0" type="number" value={form.shipping_cost} onChange={(event) => updateField("shipping_cost", Number(event.target.value))} className={inputClass} /></label></div></section>
        <section className="rounded-2xl border border-[#d9ded2] bg-white p-5 sm:p-7"><div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between"><div><h2 className="text-lg font-extrabold text-[#17201d]">Status pesanan</h2><p className="mt-1 text-sm text-[#68736d]">Status ini digunakan pada pilihan status pesanan admin.</p></div><button type="button" onClick={() => updateField("order_statuses", defaultStatuses)} className="text-left text-xs font-bold text-[#147396] hover:underline sm:text-right">Kembalikan default</button></div><div className="mt-4 flex flex-wrap gap-2">{form.order_statuses.map((status) => <button key={status} type="button" onClick={() => removeStatus(status)} title="Hapus status" className="rounded-lg bg-[#edf7f3] px-3 py-2 text-xs font-bold text-[#27775f] transition hover:bg-[#f5eded] hover:text-[#7d0a30]">{statusLabels[status] ?? status} ×</button>)}</div><div className="mt-4 flex gap-2"><input value={newStatus} onChange={(event) => setNewStatus(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addStatus(); } }} placeholder="Tambah status baru" className={`${inputClass} min-w-0 flex-1`} /><button type="button" onClick={addStatus} className="rounded-xl border border-[#147396] px-4 text-sm font-bold text-[#147396] hover:bg-[#147396]/5">Tambah</button></div></section>
        {error && <p className="rounded-xl bg-[#f5eded] px-4 py-3 text-sm font-semibold text-[#7d0a30]">{error}</p>}{success && <p className="rounded-xl bg-[#edf7f3] px-4 py-3 text-sm font-semibold text-[#27775f]">{success}</p>}<div className="flex justify-end"><button disabled={isSaving || isLoading} type="submit" className="min-h-11 rounded-xl bg-[#147396] px-6 text-sm font-bold text-white transition hover:bg-[#0f617d] disabled:cursor-not-allowed disabled:opacity-60">{isSaving ? "Menyimpan..." : "Simpan pengaturan"}</button></div>
      </form>
    </section>
  );
}
