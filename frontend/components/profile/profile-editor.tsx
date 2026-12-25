"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { UserCircle } from "@/components/landing/icons";
import { useAuth } from "@/contexts/auth-context";
import { apiClient } from "@/lib/api";
import { LoadingDots } from "@/components/ui/loading-dots";

type ProfileData = {
  gender: string;
  religion: string;
  education: string;
};

type PhotoData = {
  id: string;
  photo_url: string;
  is_active: boolean;
};

type BalanceData = {
  saldo: number;
};

type ProfileEditorProps = {
  backHref: string;
  backLabel: string;
  eyebrow: string;
  title: string;
  description: string;
};

export function ProfileEditor({
  backHref,
  backLabel,
  eyebrow,
  title,
  description,
}: ProfileEditorProps) {
  const { user, isLoading, loadCurrentUser } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [gender, setGender] = useState("");
  const [religion, setReligion] = useState("");
  const [education, setEducation] = useState("");
  const [photo, setPhoto] = useState<PhotoData | null>(null);
  const [preview, setPreview] = useState("");
  const [balance, setBalance] = useState(0);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!user) return;

    queueMicrotask(() => {
      setUsername(user.username || "");
      setEmail(user.email || "");
    });

    void Promise.allSettled([
      apiClient.get<{ data: ProfileData }>("/profile-users/me"),
      apiClient.get<{ data: PhotoData[] }>("/user-photos/me"),
      apiClient.get<{ data: BalanceData }>("/balance/me"),
    ]).then(([profileResult, photoResult, balanceResult]) => {
      if (profileResult.status === "fulfilled") {
        const profile = profileResult.value.data.data;
        setGender(profile.gender || "");
        setReligion(profile.religion || "");
        setEducation(profile.education || "");
      }
      if (photoResult.status === "fulfilled") {
        const activePhoto =
          photoResult.value.data.data?.find((item) => item.is_active) ??
          photoResult.value.data.data?.[0] ??
          null;
        setPhoto(activePhoto);
        setPreview(activePhoto?.photo_url || "");
      }
      if (balanceResult.status === "fulfilled") {
        setBalance(balanceResult.value.data.data?.saldo ?? 0);
      }
    });
  }, [user]);

  if (isLoading || !user) {
    return (
      <div className="grid min-h-64 place-items-center text-[#147396]">
        <LoadingDots label="Memuat profil" />
      </div>
    );
  }

  const saveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      await apiClient.put("/users/me", {
        username: username.trim(),
        email: email.trim(),
      });

      const profileBody = {
        gender: gender.trim(),
        religion: religion.trim(),
        education: education.trim(),
      };
      try {
        await apiClient.put("/profile-users/me", profileBody);
      } catch {
        await apiClient.post("/profile-users", profileBody);
      }

      await loadCurrentUser();
      setMessage("Profil berhasil diperbarui.");
    } catch {
      setMessage("Gagal memperbarui profil. Periksa kembali data yang diisi.");
    } finally {
      setSaving(false);
    }
  };

  const uploadPhoto = async (file: File) => {
    setUploading(true);
    setMessage("");
    const localPreview = URL.createObjectURL(file);
    setPreview(localPreview);

    const formData = new FormData();
    formData.append("photo", file);

    try {
      const response = photo?.id
        ? await apiClient.put<{ data: PhotoData }>(
            `/user-photos/${photo.id}/upload`,
            formData,
          )
        : await apiClient.post<{ data: PhotoData }>(
            "/user-photos/upload",
            formData,
          );
      setPhoto(response.data.data);
      setPreview(response.data.data.photo_url);
      window.dispatchEvent(
        new CustomEvent("profile-photo-updated", {
          detail: response.data.data.photo_url,
        }),
      );
      setMessage("Foto profil berhasil diperbarui.");
    } catch (error: unknown) {
      const detail =
        typeof error === "object" && error !== null && "response" in error
          ? (error as { response?: { data?: { message?: string } } }).response
              ?.data?.message
          : undefined;
      setMessage(
        detail ||
          "Gagal mengunggah foto. Gunakan JPEG, PNG, GIF, atau WebP maksimal 5 MB.",
      );
      setPreview(photo?.photo_url || "");
    } finally {
      URL.revokeObjectURL(localPreview);
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <section className="mx-auto max-w-5xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#147396]">
            {eyebrow}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.03em] text-[#17201d] sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#68736d]">{description}</p>
        </div>
        <Link
          className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[#d9ded2] px-4 py-2 text-sm font-semibold text-[#147396] transition hover:border-[#147396] hover:bg-[#147396]/5"
          href={backHref}
        >
          {backLabel}
        </Link>
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="h-fit rounded-2xl border border-[#e5e9e2] bg-white p-6 text-center shadow-sm">
          <div className="mx-auto grid size-32 place-items-center overflow-hidden rounded-full border-4 border-[#eef3ef] bg-[#147396]/10">
            {preview ? (
              <Image
                src={preview}
                alt="Foto profil"
                width={128}
                height={128}
                unoptimized
                className="size-full object-cover"
              />
            ) : (
              <UserCircle size={70} />
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void uploadPhoto(file);
            }}
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className="mt-5 w-full rounded-xl bg-[#147396] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#105f7b] disabled:opacity-60"
          >
            {uploading ? "Mengunggah..." : "Ubah foto profil"}
          </button>
          <p className="mt-3 text-xs leading-5 text-[#87928b]">
            JPEG, PNG, GIF, atau WebP. Maksimal 5 MB.
          </p>
          <div className="mt-5 rounded-xl bg-[#f8faf7] p-4 text-left">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#87928b]">Saldo akun</p>
            <p className="mt-1 text-lg font-extrabold text-[#147396]">Rp {balance.toLocaleString("id-ID")}</p>
          </div>
        </aside>

        <form
          onSubmit={saveProfile}
          className="rounded-2xl border border-[#e5e9e2] bg-white p-6 shadow-sm sm:p-8"
        >
          <h2 className="text-lg font-bold text-[#17201d]">Informasi akun</h2>
          {message && (
            <p className="mt-4 rounded-xl bg-[#edf7f3] px-4 py-3 text-sm font-semibold text-[#147396]">
              {message}
            </p>
          )}
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-semibold text-[#68736d]">
              Nama pengguna
              <input value={username} onChange={(event) => setUsername(event.target.value)} required className="mt-2 w-full rounded-xl border border-[#d9ded2] px-4 py-3 text-sm text-[#17201d] outline-none focus:border-[#147396] focus:ring-2 focus:ring-[#147396]/10" />
            </label>
            <label className="text-sm font-semibold text-[#68736d]">
              Alamat email
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required className="mt-2 w-full rounded-xl border border-[#d9ded2] px-4 py-3 text-sm text-[#17201d] outline-none focus:border-[#147396] focus:ring-2 focus:ring-[#147396]/10" />
            </label>
            <label className="text-sm font-semibold text-[#68736d]">
              Jenis kelamin
              <input value={gender} onChange={(event) => setGender(event.target.value)} required maxLength={20} placeholder="Contoh: Perempuan" className="mt-2 w-full rounded-xl border border-[#d9ded2] px-4 py-3 text-sm text-[#17201d] outline-none focus:border-[#147396] focus:ring-2 focus:ring-[#147396]/10" />
            </label>
            <label className="text-sm font-semibold text-[#68736d]">
              Agama
              <input value={religion} onChange={(event) => setReligion(event.target.value)} required maxLength={50} placeholder="Contoh: Islam" className="mt-2 w-full rounded-xl border border-[#d9ded2] px-4 py-3 text-sm text-[#17201d] outline-none focus:border-[#147396] focus:ring-2 focus:ring-[#147396]/10" />
            </label>
            <label className="text-sm font-semibold text-[#68736d] sm:col-span-2">
              Pendidikan
              <input value={education} onChange={(event) => setEducation(event.target.value)} required maxLength={100} placeholder="Contoh: D3 Teknik Informatika" className="mt-2 w-full rounded-xl border border-[#d9ded2] px-4 py-3 text-sm text-[#17201d] outline-none focus:border-[#147396] focus:ring-2 focus:ring-[#147396]/10" />
            </label>
          </div>
          <button type="submit" disabled={saving} className="mt-6 min-h-11 rounded-xl bg-[#17201d] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#147396] disabled:opacity-60">
            {saving ? "Menyimpan..." : "Simpan perubahan"}
          </button>
        </form>
      </div>
    </section>
  );
}
