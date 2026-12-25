"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useProducts } from "@/contexts/product-context";
import { useOrders } from "@/contexts/order-context";
import { ProductCatalog } from "@/components/printing/product-catalog";

type OrderNotification = {
  type: "success" | "error";
  message: string;
};

export default function OrderPage() {
  const { products } = useProducts();
  const { createOrder, isSubmitting, error: orderError } = useOrders();
  const searchParams = useSearchParams();
  const [productID, setProductID] = useState(searchParams.get("product") ?? "");
  const [quantity, setQuantity] = useState(100);
  const [copies, setCopies] = useState(1);
  const [printColor, setPrintColor] = useState("Hitam putih");
  const [sides, setSides] = useState("Satu sisi");
  const [binding, setBinding] = useState("Soft cover");
  const [fileName, setFileName] = useState("");
  const [designFile, setDesignFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [notification, setNotification] = useState<OrderNotification | null>(null);
  const selectedProduct = products.find((item) => item.id === productID) ?? products[0];
  const product = selectedProduct?.name_product ?? "Belum ada produk";
  const isDocument = /Skripsi|Makalah|Dokumen/i.test(product);
  const unitPrice = selectedProduct?.price ?? 0;
  const estimate = useMemo(() => unitPrice * quantity * copies, [unitPrice, quantity, copies]);

  const handleFileChange = async (file?: File) => {
    if (!file) return;
    setDesignFile(file);
    setFileName(file.name);
    setPageCount(null);
    if (!/\.pdf$/i.test(file.name)) return;

    const bytes = new Uint8Array(await file.arrayBuffer());
    const pdfText = new TextDecoder("latin1").decode(bytes);
    const pages = [...pdfText.matchAll(/\/Type\s*\/Page\b/g)].length;
    if (pages > 0) {
      setPageCount(pages);
      setQuantity(pages);
    }
  };

  const submitOrder = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotification(null);
    if (!selectedProduct) {
      setNotification({ type: "error", message: "Silakan pilih produk terlebih dahulu." });
      return;
    }
    if (!designFile) {
      setNotification({ type: "error", message: "Silakan unggah file desain terlebih dahulu." });
      return;
    }

    const form = event.currentTarget;
    const data = new FormData(form);
    data.set("product_id", selectedProduct.id);
    data.set(
      "specifications",
      JSON.stringify({
        print_color: printColor,
        sides,
        binding,
        material: data.get("material") || "",
        size: data.get("size") || "",
      }),
    );
    data.set("design_file", designFile);
    const order = await createOrder(data);
    if (order) {
      setNotification({
        type: "success",
        message: `Pesanan ${order.order_code} berhasil dibuat dan pembayaran telah diproses.`,
      });
      form.reset();
      setFileName("");
      setDesignFile(null);
    } else {
      setNotification({
        type: "error",
        message: orderError ?? "Pesanan gagal dibuat. Silakan periksa kembali data dan saldo kamu.",
      });
    }
  };

  return (
    <div className="mx-auto max-w-5xl">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#147396]">Order Percetakan</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-[-0.03em] text-[#17201d] sm:text-3xl">Buat pesanan baru</h1>
        <p className="mt-2 text-sm text-[#68736d]">Isi detail cetak dan pengiriman untuk mulai memesan.</p>
      </div>

      <div className="mt-7 grid items-start gap-6 lg:grid-cols-[1fr_320px]">
        <form id="order-form" className="space-y-6" onSubmit={submitOrder}>
          <section className="rounded-2xl border border-[#e5e9e2] bg-white p-5 shadow-[0_8px_30px_rgba(23,32,29,0.04)] sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-xl bg-[#147396]/10 text-sm font-bold text-[#147396]">1</span>
              <div><h2 className="font-bold">Pilih kebutuhan cetak</h2><p className="mt-0.5 text-xs text-[#87928b]">Pilih dokumen akademik atau produk promosi.</p></div>
            </div>
            <ProductCatalog
              selectedID={selectedProduct?.id ?? productID}
              onSelect={setProductID}
              title="Pilih produk cetak"
              description="Pilih produk yang ingin kamu cetak dari daftar harga terbaru."
            />
            <p className="mt-3 text-xs text-[#87928b]">Pilih produk yang ingin dicetak untuk melanjutkan detail pesanan.</p>
            {isDocument ? (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div><label className="mb-2 block text-sm font-semibold" htmlFor="print-color">Warna cetak</label><select className="w-full rounded-xl border border-[#d9ded2] bg-white px-4 py-3 text-sm outline-none focus:border-[#147396]" id="print-color" value={printColor} onChange={(event) => setPrintColor(event.target.value)}><option>Hitam putih</option><option>Berwarna</option></select></div>
                <div><label className="mb-2 block text-sm font-semibold" htmlFor="sides">Sisi cetak</label><select className="w-full rounded-xl border border-[#d9ded2] bg-white px-4 py-3 text-sm outline-none focus:border-[#147396]" id="sides" value={sides} onChange={(event) => setSides(event.target.value)}><option>Satu sisi</option><option>Dua sisi (bolak-balik)</option></select></div>
                <div><label className="mb-2 block text-sm font-semibold" htmlFor="binding">Jenis jilid</label><select className="w-full rounded-xl border border-[#d9ded2] bg-white px-4 py-3 text-sm outline-none focus:border-[#147396]" id="binding" value={binding} onChange={(event) => setBinding(event.target.value)}><option>Soft cover</option><option>Hard cover</option><option>Tanpa jilid</option></select></div>
                <div><label className="mb-2 block text-sm font-semibold" htmlFor="copies">Jumlah rangkap</label><input className="w-full rounded-xl border border-[#d9ded2] px-4 py-3 text-sm outline-none focus:border-[#147396]" id="copies" type="number" min={1} value={copies} onChange={(event) => setCopies(Math.max(1, Number(event.target.value)))} /></div>
              </div>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div><label className="mb-2 block text-sm font-semibold" htmlFor="material">Bahan kertas</label><select name="material" className="w-full rounded-xl border border-[#d9ded2] bg-white px-4 py-3 text-sm outline-none focus:border-[#147396]" id="material" defaultValue="Art Paper 150 gsm"><option>Art Paper 150 gsm</option><option>Art Paper 210 gsm</option><option>Matte Paper</option></select></div>
                <div><label className="mb-2 block text-sm font-semibold" htmlFor="size">Ukuran</label><select name="size" className="w-full rounded-xl border border-[#d9ded2] bg-white px-4 py-3 text-sm outline-none focus:border-[#147396]" id="size" defaultValue="A5"><option>A5</option><option>A4</option><option>A3</option><option>Ukuran khusus</option></select></div>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-[#e5e9e2] bg-white p-5 shadow-[0_8px_30px_rgba(23,32,29,0.04)] sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-xl bg-[#147396]/10 text-sm font-bold text-[#147396]">2</span>
              <div><h2 className="font-bold">Unggah desain</h2><p className="mt-0.5 text-xs text-[#87928b]">Gunakan file siap cetak dengan resolusi tinggi.</p></div>
            </div>
            <label className="flex cursor-pointer flex-col items-center rounded-xl border border-dashed border-[#b8c9c4] bg-[#f8faf8] px-4 py-8 text-center transition hover:border-[#147396] hover:bg-[#147396]/5" htmlFor="design-file">
              <span className="grid size-11 place-items-center rounded-full bg-[#147396]/10 text-xl text-[#147396]">↑</span>
              <span className="mt-3 text-sm font-semibold text-[#17201d]">{fileName || "Pilih file desain untuk diunggah"}</span>
              <span className="mt-1 text-xs text-[#87928b]">PDF, PNG, atau JPG · Maksimal 20 MB</span>
              <input className="sr-only" id="design-file" name="design_file" type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={(event) => void handleFileChange(event.target.files?.[0])} />
            </label>
            <div className="mt-5">
              <label className="mb-2 block text-sm font-semibold" htmlFor="quantity">{isDocument ? "Jumlah halaman" : "Jumlah cetak"}</label>
              <input className="w-full rounded-xl border border-[#d9ded2] px-4 py-3 text-sm outline-none focus:border-[#147396]" id="quantity" name="quantity" type="number" min={1} value={quantity} onChange={(event) => setQuantity(Math.max(1, Number(event.target.value)))} required />
              {isDocument ? <p className="mt-1.5 text-xs text-[#87928b]">{pageCount ? `Jumlah halaman terdeteksi dari PDF: ${pageCount}. Kamu masih bisa mengubahnya.` : "Unggah PDF untuk mengisi jumlah halaman otomatis, atau isi manual."}</p> : null}
            </div>
          </section>

          <section className="rounded-2xl border border-[#e5e9e2] bg-white p-5 shadow-[0_8px_30px_rgba(23,32,29,0.04)] sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-xl bg-[#147396]/10 text-sm font-bold text-[#147396]">3</span>
              <div><h2 className="font-bold">Alamat pengiriman</h2><p className="mt-0.5 text-xs text-[#87928b]">Masukkan alamat lengkap penerima.</p></div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="mb-2 block text-sm font-semibold" htmlFor="recipient">Nama penerima</label><input name="recipient_name" className="w-full rounded-xl border border-[#d9ded2] px-4 py-3 text-sm outline-none focus:border-[#147396]" id="recipient" placeholder="Nama lengkap" required /></div>
              <div><label className="mb-2 block text-sm font-semibold" htmlFor="phone">Nomor telepon</label><input name="recipient_phone" className="w-full rounded-xl border border-[#d9ded2] px-4 py-3 text-sm outline-none focus:border-[#147396]" id="phone" type="tel" placeholder="08xxxxxxxxxx" required /></div>
            </div>
            <div className="mt-4"><label className="mb-2 block text-sm font-semibold" htmlFor="address">Alamat lengkap</label><textarea name="shipping_address" className="min-h-24 w-full resize-y rounded-xl border border-[#d9ded2] px-4 py-3 text-sm outline-none focus:border-[#147396]" id="address" placeholder="Nama jalan, nomor rumah, kecamatan, kota, dan kode pos" required /></div>
          </section>
        </form>

        <aside className="h-fit rounded-2xl border border-[#d9ded2] bg-white p-5 shadow-[0_8px_30px_rgba(23,32,29,0.06)] lg:sticky lg:top-6">
          <h2 className="text-lg font-bold">Ringkasan pesanan</h2>
          <div className="mt-5 space-y-3 border-b border-[#eef0e9] pb-5 text-sm">
            <div className="flex justify-between gap-3"><span className="text-[#68736d]">Produk</span><span className="text-right font-semibold">{product}</span></div>
            <div className="flex justify-between gap-3"><span className="text-[#68736d]">{isDocument ? "Halaman × rangkap" : "Jumlah"}</span><span className="font-semibold">{quantity}{isDocument ? ` × ${copies}` : " pcs"}</span></div>
            {isDocument ? <><div className="flex justify-between gap-3"><span className="text-[#68736d]">Warna</span><span className="font-semibold">{printColor}</span></div><div className="flex justify-between gap-3"><span className="text-[#68736d]">Jilid</span><span className="font-semibold">{binding}</span></div></> : null}
            <div className="flex justify-between gap-3"><span className="text-[#68736d]">Harga satuan</span><span className="font-semibold">Rp {unitPrice.toLocaleString("id-ID")}</span></div>
          </div>
          <div className="mt-4 flex items-center justify-between"><span className="text-sm font-semibold">Estimasi total</span><span className="text-lg font-extrabold text-[#147396]">Rp {estimate.toLocaleString("id-ID")}</span></div>
          <p className="mt-2 text-xs leading-5 text-[#87928b]">Harga akhir dapat berubah sesuai spesifikasi dan biaya pengiriman.</p>
          <button form="order-form" disabled={isSubmitting || !selectedProduct || !designFile} className="mt-5 w-full rounded-xl bg-[#7d0a30] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#650824] disabled:cursor-not-allowed disabled:opacity-60" type="submit">{isSubmitting ? "Mengirim pesanan..." : "Lanjutkan pesanan"}</button>
        </aside>
      </div>

      {notification && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-[#17201d]/45 px-5"
          role="presentation"
          onClick={() => setNotification(null)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-2xl sm:p-10"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="order-notification-title"
            aria-describedby="order-notification-message"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setNotification(null)}
              className="absolute right-4 top-4 grid size-9 place-items-center rounded-full text-2xl leading-none text-[#87928b] transition hover:bg-[#f3f4e9] hover:text-[#17201d]"
              aria-label="Tutup notifikasi"
            >
              ×
            </button>
            <Image
              src={notification.type === "success" ? "/success_pemesanan.png" : "/failed_pemesanan.png"}
              alt={notification.type === "success" ? "Pesanan berhasil" : "Pesanan gagal"}
              width={180}
              height={161}
              className="mx-auto h-52 w-auto object-contain sm:h-60"
            />
            <h2 id="order-notification-title" className="mt-5 text-xl font-extrabold text-[#17201d]">
              {notification.type === "success" ? "Pesanan berhasil" : "Pesanan gagal"}
            </h2>
            <p id="order-notification-message" className="mt-2 text-sm leading-6 text-[#68736d]">
              {notification.type === "success"
                ? "Pesanan kamu berhasil dibuat dan sedang diproses oleh tim kami."
                : notification.message}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
