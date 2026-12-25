import Image from "next/image";
import Link from "next/link";
import { RegisterForm } from "@/components/auth/register-form";
import Logo from "@/public/logo.png";

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f3f4e9] px-5 py-10 sm:px-8">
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

        <div className="mt-7 text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#147396]">
            Buat akun
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-[-0.03em] text-[#17201d]">
            Daftar di Order Print
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#68736d]">
            Mulai pesan kebutuhan cetakmu dengan lebih praktis.
          </p>
        </div>

        <RegisterForm />

        <p className="mt-6 text-center text-sm text-[#68736d]">
          Sudah punya akun?{" "}
          <Link className="font-bold text-[#147396]" href="/login">
            Login di sini
          </Link>
        </p>
      </div>
    </main>
  );
}
