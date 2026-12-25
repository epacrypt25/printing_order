import Link from "next/link";
import AdminStatsGrid from "@/components/admin/admin-stats-grid";
import { AdminOrdersTable } from "@/components/admin/admin-orders-table";

export default function AdminPage() {
  return (
    <>
      <AdminStatsGrid />
      <section className="mt-8 rounded-2xl border border-[#d9ded2] bg-white p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#17201d]">
              Pesanan terbaru
            </h2>
            <p className="mt-1 text-sm text-[#68736d]">
              Pantau pesanan berdasarkan tanggal dan status.
            </p>
          </div>
          <Link
            className="shrink-0 text-sm font-semibold text-[#147396] hover:underline"
            href="/admin/orders"
          >
            Semua pesanan
          </Link>
        </div>
        <AdminOrdersTable limit={5} />
      </section>
    </>
  );
}
