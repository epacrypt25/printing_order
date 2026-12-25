"use client";

import { useEffect, useMemo, useState } from "react";
import { apiClient } from "@/lib/api";
import { LoadingDots } from "@/components/ui/loading-dots";

type AdminUser = {
  id: string;
  username: string;
  email: string;
  role: string;
  is_active: boolean;
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const response = await apiClient.get<{ data: AdminUser[] }>("/users");
        setUsers(response.data.data ?? []);
      } catch {
        setError("Gagal memuat daftar pengguna.");
      } finally {
        setLoading(false);
      }
    };
    void loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return users;
    return users.filter((user) =>
      [user.username, user.email, user.role]
        .join(" ")
        .toLowerCase()
        .includes(keyword),
    );
  }, [search, users]);

  return (
    <section className="mx-auto max-w-5xl">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#147396]">
        Admin
      </p>
      <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-[-0.03em] text-[#17201d] sm:text-4xl">
            Pengguna
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#68736d]">
            Daftar akun yang terdaftar pada aplikasi Order Print.
          </p>
        </div>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Cari nama atau email..."
          className="w-full rounded-xl border border-[#d9ded2] bg-white px-4 py-3 text-sm outline-none focus:border-[#147396] sm:w-72"
        />
      </div>

      <div className="mt-8 overflow-hidden rounded-2xl border border-[#e5e9e2] bg-white shadow-sm">
        {loading ? (
          <div className="px-6 py-12 text-center text-[#147396]">
            <LoadingDots label="Memuat pengguna" />
          </div>
        ) : error ? (
          <div className="px-6 py-12 text-center text-sm font-medium text-[#7d0a30]">
            {error}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-[#f8faf7] text-xs uppercase tracking-[0.08em] text-[#87928b]">
                  <tr>
                    <th className="px-5 py-4 font-bold">Nama pengguna</th>
                    <th className="px-5 py-4 font-bold">Email</th>
                    <th className="px-5 py-4 font-bold">Peran</th>
                    <th className="px-5 py-4 font-bold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef0e9]">
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="text-sm text-[#17201d]">
                      <td className="px-5 py-4 font-semibold">
                        {user.username}
                      </td>
                      <td className="px-5 py-4 text-[#68736d]">{user.email}</td>
                      <td className="px-5 py-4">
                        <span className="rounded-lg bg-[#147396]/10 px-2.5 py-1 text-xs font-bold text-[#147396]">
                          {user.role || "Pengguna"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-lg px-2.5 py-1 text-xs font-bold ${user.is_active ? "bg-[#edf7f3] text-[#27775f]" : "bg-[#f5eded] text-[#7d0a30]"}`}
                        >
                          {user.is_active ? "Aktif" : "Tidak aktif"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredUsers.length === 0 && (
              <div className="px-6 py-10 text-center text-sm text-[#68736d]">
                Tidak ada pengguna yang cocok.
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
