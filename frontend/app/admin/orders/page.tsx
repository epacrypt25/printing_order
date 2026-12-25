import { AdminOrdersTable } from "@/components/admin/admin-orders-table";

export default function AdminOrdersPage() {
  return (
    <section>
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#147396]">
          Manajemen
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.03em] text-[#17201d] sm:text-4xl">
          Daftar pesanan
        </h1>
        <p className="mt-2 text-sm text-[#68736d]">
          Urutkan pesanan berdasarkan tanggal dan saring berdasarkan status.
        </p>
      </div>

      <div className="mt-8 rounded-2xl border border-[#d9ded2] bg-white p-5 sm:p-6">
        <AdminOrdersTable />
      </div>
    </section>
  );
}
