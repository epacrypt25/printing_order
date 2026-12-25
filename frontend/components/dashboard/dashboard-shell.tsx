"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Logo from "@/public/logo.png";
import { useAuth } from "@/contexts/auth-context";
import { dashboardPathFor, isAdminUser } from "@/lib/auth";
import { LoadingDots } from "@/components/ui/loading-dots";
import { apiClient } from "@/lib/api";
import {
  Close,
  History,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Printer,
  UserCircle,
  Users,
  Wallet,
} from "@/components/landing/icons";

const userLinks = [
  { href: "/dashboard", label: "Home" },
  { href: "/dashboard/history", label: "History" },
  { href: "/dashboard/top-up", label: "Top Up Saldo" },
];

const adminLinks = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/orders", label: "Pesanan" },
  { href: "/admin/products", label: "Produk & harga" },
  { href: "/admin/users", label: "Pengguna" },
  { href: "/admin/top-ups", label: "Top Up Saldo" },
  { href: "/admin/reports", label: "Laporan" },
  { href: "/admin/settings", label: "Pengaturan" },
];

export function DashboardShell({
  children,
  admin = false,
}: {
  children: React.ReactNode;
  admin?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [welcomeModalName, setWelcomeModalName] = useState<string | null>(null);
  const [profilePhotoUrl, setProfilePhotoUrl] = useState("");
  const pathname = usePathname();
  const router = useRouter();
  const {
    user,
    isLoading,
    logout,
    welcomeName,
    welcomePending,
    dismissWelcome,
  } = useAuth();
  const links = admin ? adminLinks : userLinks;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const savedName = window.sessionStorage.getItem("dashboard-welcome-name");
      const loginName = welcomePending ? welcomeName : null;
      const name = loginName || savedName;
      if (name) {
        setWelcomeModalName(name);
        window.sessionStorage.removeItem("dashboard-welcome-name");
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [welcomeName, welcomePending]);

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    const userIsAdmin = isAdminUser(user);
    if (userIsAdmin !== admin) router.replace(dashboardPathFor(user));
  }, [admin, isLoading, router, user]);

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      // Clear the local view and return to login even if the API is unavailable.
    } finally {
      router.replace("/login");
    }
  };

  useEffect(() => {
    if (!user) return;

    const loadPhoto = async () => {
      try {
        const response = await apiClient.get<{
          data: Array<{ photo_url: string; is_active: boolean }>;
        }>("/user-photos/me");
        const photos = response.data.data ?? [];
        const activePhoto =
          photos.find((item) => item.is_active) ?? photos[0] ?? null;
        setProfilePhotoUrl(activePhoto?.photo_url ?? "");
      } catch {
        setProfilePhotoUrl("");
      }
    };

    void loadPhoto();

    const handlePhotoUpdated = (event: Event) => {
      const url = (event as CustomEvent<string>).detail;
      if (url) setProfilePhotoUrl(url);
    };
    window.addEventListener("profile-photo-updated", handlePhotoUpdated);
    return () => {
      window.removeEventListener("profile-photo-updated", handlePhotoUpdated);
    };
  }, [user]);

  if (isLoading || !user || isAdminUser(user) !== admin) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f3f4e9] px-5 text-[#147396]">
        <LoadingDots label="Memeriksa sesi akun" />
      </main>
    );
  }

  const getIcon = (label: string) => {
    if (label === "Home") return <Home size={16} />;
    if (label === "Dashboard") return <LayoutDashboard size={16} />;
    if (label === "History Transaksi") return <History size={18} />;
    if (label === "Top Up Saldo") return <Wallet size={18} />;
    if (label === "Pesanan") return <Package size={16} />;
    if (label === "Produk & harga") return <Printer size={16} />;
    if (label === "Pelanggan") return <Users size={16} />;
    if (label === "Laporan") return <History size={16} />;
    if (label === "Pengaturan") {
      return (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="3" />
          <path d="m19.4 15 .1.1a1.7 1.7 0 1 1-2.4 2.4l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a1.7 1.7 0 1 1-3.4 0v-.2a1.7 1.7 0 0 0-2.9-1.2l-.1.1a1.7 1.7 0 1 1-2.4-2.4l.1-.1a1.7 1.7 0 0 0-1.2-2.9H4a1.7 1.7 0 1 1 0-3.4h.2a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a1.7 1.7 0 1 1 2.4-2.4l.1.1a1.7 1.7 0 0 0 2.9-1.2V2a1.7 1.7 0 1 1 3.4 0v.2a1.7 1.7 0 0 0 2.9 1.2l.1-.1a1.7 1.7 0 1 1 2.4 2.4l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.2a1.7 1.7 0 1 1 0 3.4h-.2a1.7 1.7 0 0 0-1.2 2.9Z" />
        </svg>
      );
    }
    if (label === "Ringkasan" || label === "Overview")
      return <LayoutDashboard size={18} />;
    if (label === "Pengguna") return <Users size={18} />;
    if (label === "Profil" || label === "Profile")
      return <UserCircle size={18} />;
    return <Package size={18} />;
  };

  return (
    <main className="min-h-screen bg-white text-[#17201d]">
      <div className="relative min-h-screen w-full">
        <aside className="fixed left-0 top-0 z-30 hidden h-screen w-64 overflow-y-auto bg-[#147396] px-5 py-6 text-white lg:block">
          <Link
            className="-mt-2 block w-fit items-center text-white transition hover:opacity-80"
            href="/"
            aria-label="Order Print beranda"
          >
            <Image
              src={Logo}
              alt="Logo Order Print"
              width={580}
              height={298}
              className="h-auto w-[82px]"
            />
          </Link>
          <div className="mt-4 flex items-center gap-3.5 rounded-xl px-2.5">
            <div className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-full bg-white/15 ring-2 ring-white/30 ring-offset-2 ring-offset-[#147396] text-white">
              {profilePhotoUrl ? (
                <Image
                  src={profilePhotoUrl}
                  alt="Foto profil"
                  width={44}
                  height={44}
                  unoptimized
                  className="size-full object-cover"
                />
              ) : (
                <UserCircle size={26} />
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-base font-bold text-white">
                {user.username || (admin ? "Administrator" : "Pengguna")}
              </p>
              <p className="truncate text-xs text-white/70">{user.email}</p>
            </div>
          </div>
          <div className="mt-10 border-white/20">
            <p className="px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-white/55">
              {admin ? "Menu admin" : "Menu akun"}
            </p>
            <nav className="mt-3 space-y-1" aria-label="Navigasi dashboard">
              {links.map((link) => {
                const isActive =
                  pathname === link.href ||
                  (link.href !== (admin ? "/admin" : "/dashboard") &&
                    pathname.startsWith(`${link.href}/`));
                return (
                  <Link
                    aria-current={isActive ? "page" : undefined}
                    className={`group flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] font-semibold transition-all duration-200 ${isActive ? "bg-white text-[#147396] shadow-md shadow-[#0b526a]/20" : "text-white/75 hover:translate-x-0.5 hover:bg-white/10 hover:text-white"}`}
                    href={link.href}
                    key={link.href}
                  >
                    <span
                      className={`grid size-8 shrink-0 place-items-center rounded-md transition-colors ${isActive ? "bg-[#147396]/10 text-[#147396]" : "bg-white/10 text-white/85 group-hover:bg-white/15 group-hover:text-white"}`}
                    >
                      {getIcon(link.label)}
                    </span>
                    <span className="truncate">{link.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        <div className="min-w-0 pt-20 lg:ml-64 lg:pt-0">
          <header className="fixed inset-x-0 top-0 z-30 flex h-20 w-full items-center justify-between bg-[#147396]/90 px-5 text-white backdrop-blur-md sm:px-8 lg:static lg:justify-end lg:bg-white lg:px-10 lg:text-[#17201d] lg:backdrop-blur-none">
            <div className="lg:hidden">
              <Link href="/" aria-label="Order Print beranda">
                <Image
                  src={Logo}
                  alt="Logo Order Print"
                  width={580}
                  height={298}
                  className="-translate-y-1 h-auto w-[104px]"
                />
              </Link>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <button
                  className="hidden size-12 place-items-center overflow-hidden rounded-full border-2 border-[#dfe8e4] bg-white p-0.5 text-[#147396] shadow-sm transition hover:border-[#147396]/40 hover:shadow-md lg:grid"
                  type="button"
                  aria-label="Buka menu profil"
                  aria-expanded={isOpen}
                  onClick={() => setIsOpen((open) => !open)}
                >
                  {isOpen ? (
                    <Close size={21} />
                  ) : profilePhotoUrl ? (
                    <Image
                      src={profilePhotoUrl}
                      alt="Foto profil"
                      width={40}
                      height={40}
                      unoptimized
                      className="size-10 rounded-full object-cover"
                    />
                  ) : (
                    <UserCircle size={23} />
                  )}
                </button>
                {isOpen ? (
                  <div className="absolute right-0 top-14 z-50 hidden w-52 rounded-xl border border-[#d9ded2] bg-white p-2 text-[#17201d] shadow-lg lg:block">
                    <div className="flex items-center gap-3 border-b border-[#eef0e9] px-3 py-3">
                      <div className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-[#147396]/10 ring-1 ring-[#dfe8e4]">
                        {profilePhotoUrl ? (
                          <Image
                            src={profilePhotoUrl}
                            alt="Foto profil"
                            width={40}
                            height={40}
                            unoptimized
                            className="size-full object-cover"
                          />
                        ) : (
                          <UserCircle size={20} />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">
                          {user.username ||
                            (admin ? "Administrator" : "User Order Print")}
                        </p>
                        <p className="mt-0.5 text-xs text-[#87928b]">
                          {admin ? "Admin" : "Pelanggan"}
                        </p>
                      </div>
                    </div>
                    <Link
                      className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-[#147396]/10 hover:text-[#147396]"
                      href={admin ? "/admin/profile" : "/dashboard/profile"}
                      onClick={() => setIsOpen(false)}
                    >
                      <UserCircle size={17} /> Profile
                    </Link>
                    <button
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#7d0a30] hover:bg-[#7d0a30]/10"
                      type="button"
                      onClick={() => void handleLogout()}
                    >
                      <LogOut size={17} /> Logout
                    </button>
                  </div>
                ) : null}
              </div>
              <button
                className="grid size-11 place-items-center rounded-xl border border-white/30 text-white transition hover:bg-white/15 lg:hidden"
                type="button"
                aria-label="Buka menu dashboard"
                aria-controls="dashboard-mobile-menu"
                aria-expanded={isOpen}
                onClick={() => setIsOpen((open) => !open)}
              >
                {isOpen ? <Close size={21} /> : <Menu size={21} />}
              </button>
            </div>
          </header>

          <nav
            id="dashboard-mobile-menu"
            className={`fixed left-auto right-5 top-[5.5rem] z-40 w-[70%] origin-top rounded border border-black/10 bg-[#f3f4e9] p-3 text-[#17201d] shadow-lg transition-all duration-300 ease-out lg:hidden sm:right-8 sm:w-[70%] ${
              isOpen
                ? "visible translate-y-0 scale-100 opacity-100"
                : "pointer-events-none invisible -translate-y-3 scale-95 opacity-0"
            }`}
            aria-hidden={!isOpen}
            aria-label="Menu dashboard mobile"
          >
            {links.map((link) => {
              const isActive =
                pathname === link.href ||
                (link.href !== (admin ? "/admin" : "/dashboard") &&
                  pathname.startsWith(`${link.href}/`));
              return (
                <Link
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${isActive ? "bg-black/5 text-[#147396]" : "hover:bg-black/5"}`}
                  href={link.href}
                  key={link.href}
                  onClick={() => setIsOpen(false)}
                >
                  {getIcon(link.label)}
                  {link.label}
                </Link>
              );
            })}
            <Link
              className={`block rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${pathname === (admin ? "/admin/profile" : "/dashboard/profile") ? "bg-black/5 text-[#147396]" : "hover:bg-black/5"}`}
              href={admin ? "/admin/profile" : "/dashboard/profile"}
              onClick={() => setIsOpen(false)}
            >
              Profile
            </Link>
            <hr className="my-2 border-[#147396]" />
            <button
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#7D0A30] px-4 py-3 text-center text-sm font-bold text-[#f3f4e9] transition hover:bg-[#650824]"
              type="button"
              onClick={() => void handleLogout()}
            >
              <LogOut size={17} />
              <span>Logout</span>
            </button>
          </nav>

          <div className="p-5 sm:p-8 lg:p-10">{children}</div>
        </div>
      </div>
      {welcomeModalName ? (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#17201d]/55 p-4 backdrop-blur-sm">
          <section
            className="relative w-full max-w-md rounded-2xl bg-white p-7 text-center shadow-2xl sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dashboard-welcome-title"
            aria-describedby="dashboard-welcome-message"
          >
            <button
              className="absolute right-4 top-4 grid size-9 place-items-center rounded-lg text-[#68736d] transition hover:bg-[#f3f4e9] hover:text-[#17201d]"
              type="button"
              aria-label="Tutup pesan selamat datang"
              onClick={() => {
                setWelcomeModalName(null);
                dismissWelcome();
              }}
            >
              <Close size={20} />
            </button>
            <Image
              src="/staus_login_success.png"
              alt="Login berhasil"
              width={190}
              height={190}
              priority
              className="mx-auto size-44 object-contain sm:size-48"
            />
            <h2
              className="mt-5 text-2xl font-extrabold text-[#17201d]"
              id="dashboard-welcome-title"
            >
              Selamat datang!
            </h2>
            <p
              className="mt-2 text-sm leading-6 text-[#68736d]"
              id="dashboard-welcome-message"
            >
              Login berhasil. Halo, {welcomeModalName}.
            </p>
          </section>
        </div>
      ) : null}
    </main>
  );
}
