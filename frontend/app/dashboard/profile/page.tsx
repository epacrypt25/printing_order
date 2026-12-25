import { ProfileEditor } from "@/components/profile/profile-editor";

export default function ProfilePage() {
  return (
    <ProfileEditor
      backHref="/dashboard"
      backLabel="Kembali ke dashboard"
      eyebrow="Akun Anda"
      title="Profil"
      description="Kelola foto dan informasi akun yang digunakan untuk layanan Order Print."
    />
  );
}
