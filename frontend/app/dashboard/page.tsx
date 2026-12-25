import { ProductCatalog } from "@/components/printing/product-catalog";

export default function DashboardPage() {
  return (
    <section>
      <ProductCatalog
        title="Mulai pesanan baru"
        description="Pilih produk cetak sesuai kebutuhanmu. Harga diambil langsung dari database."
      />
    </section>
  );
}
