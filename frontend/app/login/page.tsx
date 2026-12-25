"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Logo from "@/public/logo.png";
import { Eye, EyeOff } from "@/components/landing/icons";
import { useAuth } from "@/contexts/auth-context";
import { dashboardPathFor } from "@/lib/auth";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const loginFlowStarted = useRef(false);
  const { user, isLoading, isSubmitting, error, login } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user && !loginFlowStarted.current) {
      router.replace(dashboardPathFor(user));
    }
  }, [isLoading, router, user]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    loginFlowStarted.current = true;
    const formData = new FormData(event.currentTarget);
    const authenticatedUser = await login({
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
    });
    if (authenticatedUser) {
      router.replace(dashboardPathFor(authenticatedUser));
    } else {
      loginFlowStarted.current = false;
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f3f4e9] px-5 py-12 sm:px-8">
      <div className="w-full max-w-md rounded-2xl border border-[#d9ded2] bg-white p-6 shadow-sm sm:p-8">
        <Link
          className="mx-auto block w-fit"
          href="/"
          aria-label="Kembali ke beranda"
        >
          <Image
            className="h-auto w-[130px]"
            src={Logo}
            alt="Logo Order Print"
            width={580}
            height={298}
            priority
          />
        </Link>

        <div className="mt-8 text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#147396]">
            Selamat datang
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-[-0.03em] text-[#17201d]">
            Masuk ke akunmu
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#68736d]">
            Kelola pesanan cetakmu dengan lebih mudah.
          </p>
        </div>

        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label
              className="mb-2 block text-sm font-semibold text-[#17201d]"
              htmlFor="email"
            >
              Email
            </label>
            <input
              className="w-full rounded-xl border border-[#cbd4cc] px-4 py-3 text-sm text-[#17201d] outline-none placeholder:text-[#87928b] focus:border-[#147396] focus:ring-2 focus:ring-[#147396]/20"
              id="email"
              name="email"
              type="email"
              placeholder="nama@email.com"
              autoComplete="email"
              required
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label
                className="block text-sm font-semibold text-[#17201d]"
                htmlFor="password"
              >
                Password
              </label>
              <button
                className="text-xs font-semibold text-[#147396] hover:text-[#0f5d79]"
                type="button"
              >
                Lupa password?
              </button>
            </div>
            <div className="relative">
              <input
                className="w-full rounded-xl border border-[#cbd4cc] px-4 py-3 pr-20 text-sm text-[#17201d] outline-none placeholder:text-[#87928b] focus:border-[#147396] focus:ring-2 focus:ring-[#147396]/20"
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Masukkan password"
                autoComplete="current-password"
                required
              />
              <button
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#147396] transition hover:text-[#0f5d79]"
                type="button"
                aria-label={
                  showPassword ? "Sembunyikan password" : "Tampilkan password"
                }
                title={
                  showPassword ? "Sembunyikan password" : "Tampilkan password"
                }
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          {error ? (
            <p
              className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
              role="alert"
            >
              {error}
            </p>
          ) : null}

          <button
            className="w-full rounded-xl bg-[#7D0A30] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#650824] disabled:cursor-not-allowed disabled:opacity-60"
            type="submit"
            disabled={isSubmitting || isLoading}
          >
            {isSubmitting ? "Memproses..." : "Login"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#68736d]">
          Belum punya akun?{" "}
          <Link className="font-bold text-[#147396]" href="/register">
            Daftar sekarang
          </Link>
        </p>
      </div>
    </main>
  );
}
