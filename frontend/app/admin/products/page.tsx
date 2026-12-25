"use client";

import { useEffect, useMemo, useState } from "react";
import { useProducts } from "@/contexts/product-context";
import type { Product } from "@/types/product";
import { LoadingDots } from "@/components/ui/loading-dots";

type ProductForm = { name_product: string; price: string };
const emptyForm: ProductForm = { name_product: "", price: "" };

function formatPrice(price: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 2,
  }).format(price);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(
    new Date(value),
  );
}

export default function AdminProductsPage() {
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [editingID, setEditingID] = useState<string | null>(null);
  const [deletingID, setDeletingID] = useState<string | null>(null);
  const [validationError, setValidationError] = useState("");
  const [message, setMessage] = useState("");
  const {
    products,
    isLoading,
    isSubmitting,
    error,
    loadProducts,
    createProduct,
    updateProduct,
    deleteProduct: removeProduct,
    clearError,
  } = useProducts();

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return products;
    return products.filter((product) =>
      product.name_product.toLowerCase().includes(keyword),
    );
  }, [products, search]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingID(null);
  };

  const startEdit = (product: Product) => {
    setEditingID(product.id);
    setForm({ name_product: product.name_product, price: String(product.price) });
    clearError();
    setValidationError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submitProduct = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearError();
    setValidationError("");
    setMessage("");
    const name = form.name_product.trim();
    const price = Number(form.price);
    if (!name || name.length > 100 || !Number.isFinite(price) || price <= 0) {
      setValidationError("Nama produk wajib diisi dan harga harus lebih dari 0.");
      return;
    }

    const payload = { name_product: name, price };
    const product = editingID
      ? await updateProduct(editingID, payload)
      : await createProduct(payload);
    if (product) {
      setMessage(editingID ? "Produk berhasil diperbarui." : "Produk berhasil ditambahkan.");
      resetForm();
    }
  };

  const deleteProduct = async (product: Product) => {
    if (!window.confirm(`Hapus produk “${product.name_product}”?`)) return;
    setDeletingID(product.id);
    clearError();
    setMessage("");
    const deleted = await removeProduct(product.id);
    if (deleted) {
      if (editingID === product.id) resetForm();
      setMessage("Produk berhasil dihapus.");
    }
    setDeletingID(null);
  };

  return (
    <section className="mx-auto max-w-6xl">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#147396]">Admin</p>
      <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-[-0.03em] text-[#17201d] sm:text-4xl">Produk & harga</h1>
          <p className="mt-2 text-sm leading-6 text-[#68736d]">Kelola daftar produk cetak dan harga yang tersedia.</p>
        </div>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Cari produk..."
          className="w-full rounded-xl border border-[#d9ded2] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#147396] sm:w-72"
        />
      </div>

      <form onSubmit={submitProduct} className="mt-8 rounded-2xl border border-[#e5e9e2] bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-bold text-[#17201d]">{editingID ? "Edit produk" : "Tambah produk"}</h2>
        <p className="mt-1 text-sm text-[#68736d]">Isi nama produk dan harga dalam rupiah.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-[minmax(0,1fr)_220px_auto] sm:items-end">
          <label className="text-sm font-semibold text-[#68736d]">
            Nama produk
            <input
              required
              maxLength={100}
              value={form.name_product}
              onChange={(event) => setForm((current) => ({ ...current, name_product: event.target.value }))}
              placeholder="Contoh: Kartu nama"
              className="mt-2 w-full rounded-xl border border-[#d9ded2] px-4 py-3 text-sm text-[#17201d] outline-none focus:border-[#147396] focus:ring-2 focus:ring-[#147396]/10"
            />
          </label>
          <label className="text-sm font-semibold text-[#68736d]">
            Harga
            <input
              required
              min="1"
              step="0.01"
              type="number"
              value={form.price}
              onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))}
              placeholder="50000"
              className="mt-2 w-full rounded-xl border border-[#d9ded2] px-4 py-3 text-sm text-[#17201d] outline-none focus:border-[#147396] focus:ring-2 focus:ring-[#147396]/10"
            />
          </label>
          <div className="flex gap-2">
            <button type="submit" disabled={isSubmitting} className="min-h-11 flex-1 rounded-xl bg-[#147396] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#105f7b] disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none">
              {isSubmitting ? "Menyimpan..." : editingID ? "Simpan" : "Tambah"}
            </button>
            {editingID && <button type="button" onClick={resetForm} className="min-h-11 rounded-xl border border-[#d9ded2] px-4 py-3 text-sm font-bold text-[#68736d] transition hover:border-[#147396] hover:text-[#147396]">Batal</button>}
          </div>
        </div>
        {(error || validationError || message) && <p className={`mt-4 rounded-xl px-4 py-3 text-sm font-semibold ${error || validationError ? "bg-[#f5eded] text-[#7d0a30]" : "bg-[#edf7f3] text-[#27775f]"}`}>{error || validationError || message}</p>}
      </form>

      <div className="mt-6 overflow-hidden rounded-2xl border border-[#e5e9e2] bg-white shadow-sm">
        {isLoading ? (
          <div className="px-6 py-12 text-center text-[#147396]"><LoadingDots label="Memuat produk" /></div>
        ) : error && products.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm font-medium text-[#7d0a30]">{error}</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left">
                <thead className="bg-[#f8faf7] text-xs uppercase tracking-[0.08em] text-[#87928b]"><tr><th className="px-5 py-4 font-bold">Nama produk</th><th className="px-5 py-4 font-bold">Harga</th><th className="px-5 py-4 font-bold">Dibuat</th><th className="px-5 py-4 text-right font-bold">Aksi</th></tr></thead>
                <tbody className="divide-y divide-[#eef0e9]">
                  {filteredProducts.map((product) => (
                    <tr key={product.id} className="text-sm text-[#17201d]">
                      <td className="px-5 py-4 font-semibold">{product.name_product}</td>
                      <td className="px-5 py-4 font-medium text-[#147396]">{formatPrice(product.price)}</td>
                      <td className="px-5 py-4 text-[#68736d]">{formatDate(product.created_at)}</td>
                      <td className="px-5 py-4"><div className="flex justify-end gap-2">
                        <button type="button" onClick={() => startEdit(product)} className="rounded-lg border border-[#d9ded2] px-3 py-2 text-xs font-bold text-[#147396] transition hover:border-[#147396] hover:bg-[#147396]/5">Edit</button>
                        <button type="button" disabled={deletingID === product.id} onClick={() => void deleteProduct(product)} className="rounded-lg border border-[#f0d8df] px-3 py-2 text-xs font-bold text-[#7d0a30] transition hover:bg-[#f5eded] disabled:opacity-50">{deletingID === product.id ? "Menghapus..." : "Hapus"}</button>
                      </div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredProducts.length === 0 && <div className="px-6 py-10 text-center text-sm text-[#68736d]">{search ? "Produk tidak ditemukan." : "Belum ada produk."}</div>}
          </>
        )}
      </div>
    </section>
  );
}
