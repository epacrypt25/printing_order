import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default function UserDashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <DashboardShell>{children}</DashboardShell>;
}
