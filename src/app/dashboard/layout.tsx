
"use client";

import { usePathname } from "next/navigation";
import DashboardShell from "@/components/dashboard/DashboardShell";
import type { UserRole } from "@/lib/types";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const role: UserRole = pathname.startsWith("/dashboard/admin")
    ? "admin"
    : pathname.startsWith("/dashboard/seller")
      ? "seller"
      : "user";

  return <DashboardShell role={role}>{children}</DashboardShell>;
}
