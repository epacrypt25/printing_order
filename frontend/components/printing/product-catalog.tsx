"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useProducts } from "@/contexts/product-context";
import { LoadingDots } from "@/components/ui/loading-dots";

type ProductCatalogProps = {
  selectedID?: string;
  onSelect?: (id: string) => void;
  title?: string;
  description?: string;
};

export function ProductCatalog({
  selectedID,
  onSelect,
  title = "Pilih produk cetak",
  description = "Pilih produk yang ingin kamu cetak.",
}: ProductCatalogProps) {
  const { products, isLoading, error, loadProducts } = useProducts();

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  return (
    <section className="rounded-2xl border border-[#e5e9e2] bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-5">
        <h2 className="text-lg font-bold text-[#17201d]">{title}</h2>
        <p className="mt-1 text-sm text-[#68736d]">{description}</p>
      </div>

      {isLoading ? (
        <div className="rounded-xl border border-dashed border-[#d9ded2] px-4 py-8 text-center text-[#147396]">
          <LoadingDots label="Memuat produk" />
        </div>
      ) : error ? (
        <div className="rounded-xl border border-[#f0d8df] bg-[#f5eded] px-4 py-4 text-sm text-[#7d0a30]">
          {error}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#d9ded2] px-4 py-8 text-center text-sm text-[#68736d]">
          Belum ada produk yang tersedia.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {products.map((product) => {
            const selected = product.id === selectedID;
            const className = `group relative overflow-hidden rounded-xl border p-2.5 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-lg sm:rounded-2xl sm:p-4 ${selected ? "border-[#147396] bg-[#147396] text-white ring-4 ring-[#147396]/10" : "border-[#d9ded2] bg-white hover:border-[#147396]/40"}`;
            const content = (
              <>
                <div className="flex items-start justify-between gap-3">
                  <span className={`grid size-8 place-items-center rounded-lg text-sm font-extrabold sm:size-10 sm:rounded-xl sm:text-base ${selected ? "bg-white/15 text-white" : "bg-[#147396]/10 text-[#147396]"}`}>
                    {product.name_product.slice(0, 1).toUpperCase()}
                  </span>
                  {onSelect && <span className={`grid size-6 shrink-0 place-items-center rounded-full border text-xs ${selected ? "border-white bg-white text-[#147396]" : "border-[#cbd6d1] text-transparent"}`}>✓</span>}
                </div>
                <span className={`mt-2 block text-sm font-extrabold leading-5 sm:mt-3 sm:text-base ${selected ? "text-white" : "text-[#17201d]"}`}>{product.name_product}</span>
                <span className={`mt-1 block text-[9px] font-bold uppercase tracking-[0.12em] ${selected ? "text-white/65" : "text-[#87928b]"}`}>Mulai dari</span>
                <span className={`mt-1 block text-sm font-extrabold sm:text-base ${selected ? "text-white" : "text-[#147396]"}`}>Rp {product.price.toLocaleString("id-ID")}</span>
                <span className={`mt-2 inline-flex items-center text-[11px] font-bold sm:text-xs ${selected ? "text-white/80" : "text-[#147396]"}`}>{selected ? "Dipilih" : "Pilih"} <span className="ml-1 transition group-hover:translate-x-1">→</span></span>
              </>
            );

            if (onSelect) {
              return (
                <button
                  key={product.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onSelect(product.id)}
                  className={className}
                >
                  {content}
                </button>
              );
            }

            return (
              <Link
                key={product.id}
                href={`/dashboard/orders?product=${encodeURIComponent(product.id)}`}
                className={className}
              >
                {content}
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
