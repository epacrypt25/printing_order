import { OrderHistory } from "@/components/orders/order-history";

export default function DashboardHistoryPage() {
  return (
    <section className="mx-auto max-w-5xl">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#147396]">
        Riwayat akun
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.03em] text-[#17201d] sm:text-4xl">
        History pesanan
      </h1>
      <p className="mt-2 text-sm leading-6 text-[#68736d]">
        Lihat status dan detail semua pesanan yang pernah kamu buat.
      </p>
      <OrderHistory />
    </section>
  );
}
