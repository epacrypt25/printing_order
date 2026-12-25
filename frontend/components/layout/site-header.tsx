"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Logo from "@/public/logo.png";
import Image from "next/image";
import { Close, LogIn, Menu } from "@/components/landing/icons";

export function SiteHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="relative h-20">
      <header
        className={`fixed left-0 right-0 top-0 z-50 w-full transition-all duration-300 ${
          isScrolled
            ? "bg-[#147396]/85 shadow-md backdrop-blur-md"
            : "bg-[#147396]"
        }`}
      >
        <div className="mx-auto flex min-h-20 w-full max-w-6xl items-center gap-4 px-5 sm:px-8">
          <Link
            className="inline-flex items-center gap-2.5 text-[19px] font-extrabold tracking-[-.06em]"
            href="/"
            aria-label="Order Print beranda"
          >
            <Image
              className="h-auto w-[92px] sm:w-[108px]"
              src={Logo}
              alt="Logo Order Print"
              width={580}
              height={298}
              priority
            />
          </Link>
          <nav
            className="ml-4 hidden flex-1 justify-center gap-5 text-[16px] font-semibold text-[#FFFFFF] lg:flex xl:gap-8"
            aria-label="Navigasi utama"
          >
            <Link
              className="transition-colors hover:text-[#879e31]"
              href="#layanan"
            >
              Home
            </Link>
            <Link
              className="transition-colors hover:text-[#879e31]"
              href="#cara-kerja"
            >
              Layanan
            </Link>
            <Link
              className="transition-colors hover:text-[#879e31]"
              href="#keunggulan"
            >
              Percetakan
            </Link>
            <Link
              className="transition-colors hover:text-[#879e31]"
              href="#pesan"
            >
              Tentang Kami
            </Link>
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <button
              className="inline-flex items-center justify-center rounded-md border border-white/70 p-2 text-white transition hover:bg-white/15 lg:hidden"
              type="button"
              aria-label={isMenuOpen ? "Tutup menu" : "Buka menu"}
              aria-expanded={isMenuOpen}
              onClick={() => setIsMenuOpen((open) => !open)}
            >
              {isMenuOpen ? <Close size={22} /> : <Menu size={22} />}
            </button>
            <Link
              className="hidden rounded-xl bg-[#7D0A30] px-5 py-2 text-[16px] font-bold text-[#f3f4e9] shadow-md transition hover:bg-[#650824] lg:inline-flex lg:px-6"
              href="/login"
            >
              Login
            </Link>
          </div>
        </div>
      </header>
      <nav
        className={`fixed left-auto right-5 top-[5.5rem] z-40 w-[70%] origin-top rounded border border-black/10 bg-[#f3f4e9] p-3 shadow-lg transition-all duration-300 ease-out lg:hidden sm:right-8 sm:w-[70%] ${
          isMenuOpen
            ? "visible translate-y-0 scale-100 opacity-100"
            : "pointer-events-none invisible -translate-y-3 scale-95 opacity-0"
        }`}
        aria-hidden={!isMenuOpen}
        aria-label="Navigasi mobile"
      >
          <Link
            className="block rounded-xl px-4 py-3 text-sm font-semibold hover:bg-black/5"
            href="#layanan"
            onClick={() => setIsMenuOpen(false)}
          >
            Home
          </Link>
          <Link
            className="block rounded-xl px-4 py-3 text-sm font-semibold hover:bg-black/5"
            href="#cara-kerja"
            onClick={() => setIsMenuOpen(false)}
          >
            Layanan
          </Link>
          <Link
            className="block rounded-xl px-4 py-3 text-sm font-semibold hover:bg-black/5"
            href="#keunggulan"
            onClick={() => setIsMenuOpen(false)}
          >
            Percetakan
          </Link>
          <Link
            className="block rounded-xl border-[#147396] px-4 py-3 pb-4 text-sm font-semibold hover:bg-black/5"
            href="#pesan"
            onClick={() => setIsMenuOpen(false)}
          >
            Tentang Kami
          </Link>
          <hr className="my-2 border-[#147396]" />
          <Link
            className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-[#7D0A30] px-4 py-3 text-center text-sm font-bold text-[#f3f4e9] transition hover:bg-[#650824]"
            href="/login"
            onClick={() => setIsMenuOpen(false)}
          >
            <LogIn size={17} />
            <span>Login</span>
          </Link>
      </nav>
    </div>
  );
}
