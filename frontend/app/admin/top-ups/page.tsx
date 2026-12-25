"use client";

import { useEffect, useMemo, useState } from "react";
import { useBalance } from "@/contexts/balance-context";
import { LoadingDots } from "@/components/ui/loading-dots";

function statusClass(status: string) {
  if (status === "paid") return "bg-[#edf7f3] text-[#27775f]";
  if (status === "rejected") return "bg-[#f5eded] text-[#7d0a30]";
  return "bg-[#fff8e8] text-[#8a6910]";
}

export default function AdminTopUpsPage() {
  const { adminTopUps, isLoading, error, loadAdminTopUps, approveTopUp, rejectTopUp } = useBalance();
  const [processingID, setProcessingID] = useState<string | null>(null);
  const [rejectID, setRejectID] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("Bukti pembayaran tidak valid");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    void loadAdminTopUps();
  }, [loadAdminTopUps]);

  const approve = async (id: string) => {
    setProcessingID(id);
    await approveTopUp(id);
    setProcessingID(null);
  };

  const reject = async (id: string) => {
    setProcessingID(id);
    await rejectTopUp(id, rejectReason.trim() || "Bukti pembayaran tidak valid");
    setProcessingID(null);
    setRejectID(null);
    setRejectReason("Bukti pembayaran tidak valid");
  };

  const filteredTopUps = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return adminTopUps.filter((topUp) => {
      const matchesStatus = statusFilter === "all" || topUp.status === statusFilter;
      const matchesSearch = !keyword || [topUp.username, topUp.email, topUp.reference_code, topUp.id_users].join(" ").toLowerCase().includes(keyword);
      return matchesStatus && matchesSearch;
    });
  }, [adminTopUps, search, statusFilter]);

  return (
    <section className="mx-auto max-w-6xl">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#147396]">Keuangan</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.03em] text-[#17201d] sm:text-4xl">Top up saldo user</h1>
      <p className="mt-2 text-sm leading-6 text-[#68736d]">Periksa foto bukti pembayaran sebelum menambahkan saldo user.</p>

      <div className="mt-8 overflow-hidden rounded-2xl border border-[#e5e9e2] bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari nama, email, atau referensi..." className="rounded-xl border border-[#d9ded2] px-4 py-3 text-sm outline-none focus:border-[#147396]" />
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="rounded-xl border border-[#d9ded2] bg-white px-4 py-3 text-sm outline-none focus:border-[#147396]"><option value="all">Semua status</option><option value="pending">Menunggu</option><option value="paid">Berhasil</option><option value="rejected">Ditolak</option><option value="expired">Kedaluwarsa</option></select>
        </div>
        {isLoading ? <div className="py-12 text-center text-sm text-[#68736d]">Memuat top up...</div> : error && adminTopUps.length === 0 ? <div className="rounded-xl bg-[#f5eded] px-4 py-3 text-sm text-[#7d0a30]">{error}</div> : <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><thead className="border-b border-[#d9ded2] text-xs uppercase tracking-wide text-[#87928b]"><tr><th className="pb-3 pr-4">Referensi</th><th className="pb-3 pr-4">User</th><th className="pb-3 pr-4">Nominal</th><th className="pb-3 pr-4">Metode</th><th className="pb-3 pr-4">Bukti</th><th className="pb-3 pr-4">Status</th><th className="pb-3 text-right">Aksi</th></tr></thead><tbody className="divide-y divide-[#eef0e9]">{filteredTopUps.map((topUp) => <tr key={topUp.id_topup}><td className="py-4 pr-4 font-semibold">{topUp.reference_code}</td><td className="py-4 pr-4 text-xs text-[#68736d]"><p className="font-bold text-[#17201d]">{topUp.username || "User"}</p><p>{topUp.email}</p></td><td className="py-4 pr-4 font-bold text-[#147396]">Rp {topUp.amount.toLocaleString("id-ID")}</td><td className="py-4 pr-4 uppercase">{topUp.payment_method}</td><td className="py-4 pr-4">{topUp.proof_url ? <a href={topUp.proof_url} target="_blank" rel="noreferrer" className="font-semibold text-[#147396] hover:underline">Lihat foto</a> : "-"}</td><td className="py-4 pr-4"><span className={`rounded-lg px-2.5 py-1 text-xs font-bold ${statusClass(topUp.status)}`}>{topUp.status}</span></td><td className="py-4 text-right">{topUp.status === "pending" && <div className="flex justify-end gap-2"><button type="button" disabled={processingID === topUp.id_topup} onClick={() => void approve(topUp.id_topup)} className="rounded-lg bg-[#27775f] px-3 py-2 text-xs font-bold text-white disabled:opacity-50">Setujui</button><button type="button" disabled={processingID === topUp.id_topup} onClick={() => { setRejectID(topUp.id_topup); setRejectReason("Bukti pembayaran tidak valid"); }} className="rounded-lg bg-[#7d0a30] px-3 py-2 text-xs font-bold text-white disabled:opacity-50">Tolak</button></div>}</td></tr>)}{filteredTopUps.length === 0 && <tr><td colSpan={7} className="py-10 text-center text-sm text-[#68736d]">Tidak ada data top up yang sesuai.</td></tr>}</tbody></table></div>}
      </div>
      {rejectID && <div className="fixed inset-0 z-50 grid place-items-center bg-[#17201d]/45 p-4"><div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"><h2 className="text-lg font-bold text-[#17201d]">Tolak top up</h2><p className="mt-1 text-sm text-[#68736d]">Masukkan alasan agar user mengetahui penyebab penolakan.</p><textarea value={rejectReason} onChange={(event) => setRejectReason(event.target.value)} className="mt-5 min-h-28 w-full resize-y rounded-xl border border-[#d9ded2] px-4 py-3 text-sm outline-none focus:border-[#147396]" /><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setRejectID(null)} className="rounded-xl border border-[#d9ded2] px-4 py-2.5 text-sm font-bold text-[#68736d]">Batal</button><button type="button" disabled={processingID === rejectID} onClick={() => void reject(rejectID)} className="rounded-xl bg-[#7d0a30] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{processingID === rejectID ? "Menyimpan..." : "Tolak top up"}</button></div></div></div>}
    </section>
  );
}
