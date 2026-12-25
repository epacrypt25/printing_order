import Link from "next/link";
import Image from "next/image";
import Logo from "@/public/logo.png";

export function SiteFooter() {
  return (
    <footer className="w-full bg-[#147396] text-[#f3f4e9]">
      <div className="mx-auto max-w-6xl px-5 py-12 md:px-8 md:py-14">
        <div className="grid gap-10 sm:grid-cols-[1.5fr_.75fr_.75fr] sm:gap-8">
          <div>
            <Link
              className="inline-flex items-center"
              href="/"
              aria-label="Order Print beranda"
            >
              <Image
                className="h-auto w-[120px]"
                src={Logo}
                alt="Logo Order Print"
                width={580}
                height={298}
              />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6 text-white/75">
              Cetak mudah, hasil rapi, dan kirim ke mana saja. Order Print membantu
              mewujudkan kebutuhan cetakmu dengan lebih praktis.
            </p>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#d6a52c]">
              Jelajahi
            </p>
            <nav className="mt-4 flex flex-col items-start gap-3 text-sm text-white/80">
              <Link className="transition hover:text-white" href="#layanan">
                Layanan kami
              </Link>
              <Link className="transition hover:text-white" href="#cara-kerja">
                Cara kerja
              </Link>
              <Link className="transition hover:text-white" href="#pesan">
                Tentang kami
              </Link>
            </nav>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#d6a52c]">
              Mulai sekarang
            </p>
            <p className="mt-4 text-sm leading-6 text-white/75">
              Punya kebutuhan cetak? Kami siap membantu dari awal sampai jadi.
            </p>
            <Link
              className="mt-4 inline-flex rounded-xl bg-[#7d0a30] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#650824]"
              href="#pesan"
            >
              Mulai pesan
            </Link>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/15 pt-5 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2027 Order Print</span>
          <span>Dibuat oleh Order Print.</span>
        </div>
      </div>
    </footer>
  );
}
