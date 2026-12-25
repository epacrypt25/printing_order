"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { Eye, EyeOff } from "@/components/landing/icons";
import { useRegistration } from "@/contexts/registration-context";

export function RegisterForm() {
  const { isSubmitting, error, success, register } = useRegistration();
  const [showPassword, setShowPassword] = useState(false);
  const [dismissedFeedback, setDismissedFeedback] = useState(false);

  const feedback = success
    ? {
        type: "success" as const,
        title: "Registrasi berhasil",
        message: success,
      }
    : error
      ? { type: "error" as const, title: "Registrasi gagal", message: error }
      : null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setDismissedFeedback(false);
    const form = event.currentTarget;
    const formData = new FormData(form);

    const registered = await register({
      username: String(formData.get("username") ?? ""),
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
    });

    if (registered) form.reset();
  }

  return (
    <>
      <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
        <div>
          <label
            className="mb-2 block text-sm font-semibold text-[#17201d]"
            htmlFor="username"
          >
            Username
          </label>
          <input
            className="w-full rounded-xl border border-[#cbd4cc] px-4 py-3 text-sm text-[#17201d] outline-none placeholder:text-[#87928b] focus:border-[#147396] focus:ring-2 focus:ring-[#147396]/20"
            id="username"
            name="username"
            type="text"
            placeholder="username ..."
            autoComplete="username"
            required
          />
        </div>

        <div>
          <label
            className="mb-2 block text-sm font-semibold text-[#17201d]"
            htmlFor="register-email"
          >
            Email
          </label>
          <input
            className="w-full rounded-xl border border-[#cbd4cc] px-4 py-3 text-sm text-[#17201d] outline-none placeholder:text-[#87928b] focus:border-[#147396] focus:ring-2 focus:ring-[#147396]/20"
            id="register-email"
            name="email"
            type="email"
            placeholder="nama@email.com"
            autoComplete="email"
            required
          />
        </div>

        <div>
          <label
            className="mb-2 block text-sm font-semibold text-[#17201d]"
            htmlFor="register-password"
          >
            Password
          </label>
          <div className="relative">
            <input
              className="w-full rounded-xl border border-[#cbd4cc] px-4 py-3 pr-20 text-sm text-[#17201d] outline-none placeholder:text-[#87928b] focus:border-[#147396] focus:ring-2 focus:ring-[#147396]/20"
              id="register-password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Buat password (minimal 8 karakter)"
              autoComplete="new-password"
              minLength={8}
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

        <button
          className="w-full rounded-xl bg-[#7D0A30] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#650824] disabled:cursor-not-allowed disabled:opacity-60"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Memproses..." : "Daftar sekarang"}
        </button>
      </form>
      {feedback && !dismissedFeedback && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#17201d]/55 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setDismissedFeedback(true);
            }
          }}
        >
          <section
            className="relative w-full max-w-md rounded-2xl bg-white p-7 text-center shadow-2xl sm:p-8"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="registration-feedback-title"
            aria-describedby="registration-feedback-message"
          >
            <button
              className="absolute right-4 top-4 rounded-lg p-2 text-[#68736d] transition hover:bg-[#f3f4e9] hover:text-[#17201d]"
              type="button"
              aria-label="Tutup pesan"
              onClick={() => setDismissedFeedback(true)}
            >
              <span aria-hidden="true" className="text-xl leading-none">
                ×
              </span>
            </button>

            <Image
              className="mx-auto h-auto w-56 sm:w-64"
              src={feedback.type === "success" ? "/success.png" : "/failed.png"}
              alt={
                feedback.type === "success"
                  ? "Registrasi berhasil"
                  : "Registrasi gagal"
              }
              width={256}
              height={256}
              priority
            />
            <h2
              className="mt-5 text-xl font-extrabold text-[#17201d]"
              id="registration-feedback-title"
            >
              {feedback.title}
            </h2>
            <p
              className="mt-2 text-sm leading-6 text-[#68736d]"
              id="registration-feedback-message"
            >
              {feedback.message}
            </p>
            {feedback.type === "success" ? (
              <Link
                className="mt-6 inline-flex w-full justify-center rounded-xl bg-[#7D0A30] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#650824]"
                href="/login"
              >
                Login
              </Link>
            ) : (
              <button
                className="mt-6 w-full rounded-xl border border-[#cbd4cc] px-5 py-3 text-sm font-bold text-[#17201d] transition hover:bg-[#f3f4e9]"
                type="button"
                onClick={() => setDismissedFeedback(true)}
              >
                Tutup
              </button>
            )}
          </section>
        </div>
      )}
    </>
  );
}
