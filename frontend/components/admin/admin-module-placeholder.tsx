export function AdminModulePlaceholder({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <section className="mx-auto max-w-5xl">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#147396]">
        Admin
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.03em] text-[#17201d] sm:text-4xl">
        {title}
      </h1>
      <p className="mt-2 text-sm leading-6 text-[#68736d]">{description}</p>
      <div className="mt-8 rounded-2xl border border-dashed border-[#d9ded2] bg-[#f8faf7] px-6 py-12 text-center sm:px-10">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-[#147396]/10 text-lg font-bold text-[#147396]">
          {title.slice(0, 1)}
        </span>
        <h2 className="mt-4 text-base font-bold text-[#17201d]">
          Halaman sedang disiapkan
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#68736d]">
          Menu ini sudah tersedia di navigasi admin. Fitur pengelolaannya belum
          diimplementasikan.
        </p>
      </div>
    </section>
  );
}
