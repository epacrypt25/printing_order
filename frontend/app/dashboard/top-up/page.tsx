"use client";

import { useEffect, useState } from "react";
import { useBalance } from "@/contexts/balance-context";

function statusLabel(status: string) {
  return ({ pending: "Menunggu verifikasi", paid: "Berhasil", rejected: "Ditolak", expired: "Kedaluwarsa" }[status] ?? status);
}

function statusClass(status: string) {
  if (status === "paid") return "bg-[#edf7f3] text-[#27775f]";
  if (status === "rejected") return "bg-[#f5eded] text-[#7d0a30]";
  return "bg-[#fff8e8] text-[#8a6910]";
}

export default function TopUpPage() {
  const { balance, topUps, danaNumber, isLoading, isSubmitting, error, loadBalance, loadTopUps, loadPaymentMethods, createTopUp } = useBalance();
  const [amount, setAmount] = useState(50000);
  const method = "dana";
  const [proof, setProof] = useState<File | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    void loadBalance();
    void loadTopUps();
    void loadPaymentMethods();
  }, [loadBalance, loadPaymentMethods, loadTopUps]);

  const submitTopUp = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setMessage("");
    if (!proof || amount <= 0) {
      setMessage("Nominal dan foto bukti pembayaran wajib diisi.");
      return;
    }
    const data = new FormData();
    data.append("amount", String(amount));
    data.append("payment_method", method);
    data.append("proof", proof);
    const topUp = await createTopUp(data);
    if (topUp) {
      setMessage(`Top up ${topUp.reference_code} berhasil dikirim dan menunggu verifikasi admin.`);
      setProof(null);
      form.reset();
    }
  };

  return (
    <section className="mx-auto max-w-5xl">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#147396]">Saldo akun</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.03em] text-[#17201d] sm:text-4xl">Top up saldo</h1>
      <p className="mt-2 text-sm leading-6 text-[#68736d]">Isi saldo untuk membayar pesanan percetakan.</p>

      <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <form onSubmit={submitTopUp} className="rounded-2xl border border-[#e5e9e2] bg-white p-5 shadow-sm sm:p-7">
          <h2 className="text-lg font-bold text-[#17201d]">Kirim bukti pembayaran</h2>
          <p className="mt-1 text-sm text-[#68736d]">Lakukan pembayaran sesuai nominal, lalu upload foto screenshot bukti pembayaran.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold text-[#68736d]">Nominal top up
              <input type="number" min="10000" step="1000" value={amount} onChange={(event) => setAmount(Number(event.target.value))} className="mt-2 w-full rounded-xl border border-[#d9ded2] px-4 py-3 text-sm text-[#17201d] outline-none focus:border-[#147396]" />
            </label>
            <div className="rounded-xl border border-[#147396]/20 bg-[#147396]/5 px-4 py-3 text-sm font-bold text-[#147396]">Metode pembayaran: DANA</div>
          </div>
          <div className="mt-5 rounded-xl bg-[#f8faf7] p-4 text-sm leading-6 text-[#68736d]">Silakan transfer sesuai nominal top up melalui metode yang dipilih, lalu upload screenshot pembayaran di bawah.</div>
          <div className="mt-3 rounded-xl border border-[#147396]/20 bg-[#147396]/5 p-4"><p className="text-xs font-bold uppercase tracking-wide text-[#87928b]">Nomor DANA tujuan</p><p className="mt-1 text-lg font-extrabold tracking-wide text-[#147396]">{danaNumber || "Nomor DANA belum dikonfigurasi"}</p></div>
          <label className="mt-5 flex cursor-pointer flex-col items-center rounded-xl border border-dashed border-[#b8c9c4] bg-[#f8faf8] px-4 py-8 text-center hover:border-[#147396] hover:bg-[#147396]/5"> <span className="grid size-10 place-items-center rounded-full bg-[#147396]/10 text-lg text-[#147396]">↑</span><span className="mt-3 text-sm font-semibold text-[#17201d]">{proof?.name || "Pilih foto bukti pembayaran"}</span><span className="mt-1 text-xs text-[#87928b]">JPG, PNG, atau WebP · Maksimal 5 MB</span><input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setProof(event.target.files?.[0] ?? null)} /></label>
          {(error || message) && <p className={`mt-4 rounded-xl px-4 py-3 text-sm font-semibold ${error ? "bg-[#f5eded] text-[#7d0a30]" : "bg-[#edf7f3] text-[#27775f]"}`}>{error || message}</p>}
          <button type="submit" disabled={isSubmitting || !proof} className="mt-5 min-h-11 rounded-xl bg-[#147396] px-5 py-3 text-sm font-bold text-white hover:bg-[#105f7b] disabled:cursor-not-allowed disabled:opacity-60">{isSubmitting ? "Mengirim..." : "Kirim top up"}</button>
        </form>

        <aside className="h-fit rounded-2xl bg-[#147396] p-6 text-white shadow-sm"><p className="text-xs font-bold uppercase tracking-[0.16em] text-white/65">Saldo tersedia</p><p className="mt-3 text-3xl font-extrabold">Rp {(balance?.saldo ?? 0).toLocaleString("id-ID")}</p><p className="mt-3 text-sm leading-6 text-white/75">Saldo akan bertambah setelah admin memverifikasi bukti pembayaran kamu.</p></aside>
      </div>

      <section className="mt-8 rounded-2xl border border-[#e5e9e2] bg-white p-5 shadow-sm sm:p-7"><div className="flex items-center justify-between gap-3"><div><h2 className="text-lg font-bold text-[#17201d]">Riwayat top up</h2><p className="mt-1 text-sm text-[#68736d]">Pantau status pengisian saldo kamu.</p></div>{isLoading && <span className="text-xs text-[#87928b]">Memuat...</span>}</div>{topUps.length === 0 ? <p className="mt-6 text-sm text-[#68736d]">Belum ada riwayat top up.</p> : <div className="mt-5 space-y-3">{topUps.map((topUp) => <div key={topUp.id_topup} className="flex flex-col gap-2 rounded-xl border border-[#eef0e9] p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-bold text-[#17201d]">{topUp.reference_code}</p><p className="mt-1 text-xs text-[#87928b]">{topUp.payment_method.toUpperCase()} · {new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(new Date(topUp.created_at))}</p></div><div className="flex items-center gap-3"><span className="font-bold text-[#147396]">Rp {topUp.amount.toLocaleString("id-ID")}</span><span className={`rounded-lg px-2.5 py-1 text-xs font-bold ${statusClass(topUp.status)}`}>{statusLabel(topUp.status)}</span></div></div>)}</div>}</section>
    </section>
  );
}
