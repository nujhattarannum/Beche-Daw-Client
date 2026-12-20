"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Star,
  Store,
  User,
  Package,
  PlusCircle,
  Receipt,
  Users,
  ShieldCheck,
  Tags,
  CreditCard,
  Menu,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { SessionUser, UserRole } from "@/lib/types";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const navByRole: Record<UserRole, NavItem[]> = {
  user: [
    { label: "Overview", href: "/dashboard/user", icon: LayoutDashboard },
    { label: "My Orders", href: "/dashboard/user/orders", icon: ShoppingBag },
    { label: "My Reviews", href: "/dashboard/user/reviews", icon: Star },
    { label: "Become a Seller", href: "/dashboard/user/become-seller", icon: Store },
    { label: "Profile", href: "/dashboard/user/profile", icon: User },
  ],
  seller: [
    { label: "Overview", href: "/dashboard/seller", icon: LayoutDashboard },
    { label: "My Listings", href: "/dashboard/seller/listings", icon: Package },
    { label: "Create Listing", href: "/dashboard/seller/listings/create", icon: PlusCircle },
    { label: "My Sales", href: "/dashboard/seller/sales", icon: Receipt },
    { label: "My Purchases", href: "/dashboard/seller/purchases", icon: ShoppingBag },
    { label: "Profile", href: "/dashboard/seller/profile", icon: User },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Manage Users", href: "/dashboard/admin/users", icon: Users },
    { label: "Manage Sellers", href: "/dashboard/admin/sellers", icon: ShieldCheck },
    { label: "Manage Listings", href: "/dashboard/admin/listings", icon: Package },
    { label: "Categories", href: "/dashboard/admin/categories", icon: Tags },
    { label: "Orders", href: "/dashboard/admin/orders", icon: ShoppingBag },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: CreditCard },
    { label: "Reviews", href: "/dashboard/admin/reviews", icon: Star },
  ],
};

function SidebarLinks({
  role,
  pathname,
  onNavigate,
}: {
  role: UserRole;
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav className="flex flex-col gap-1">
      {navByRole[role].map(({ label, href, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              active
                ? "bg-teal-700 text-white"
                : "text-slate-600 hover:bg-teal-50 hover:text-teal-800"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export default function DashboardShell({
  role,
  user,
  children,
}: {
  role: UserRole;
  user?: SessionUser | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center gap-2 border-b border-slate-200 px-5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-white">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <span className="font-bold tracking-tight text-slate-950">
            Bechedaw<span className="text-teal-700">.com</span>
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {role} Dashboard
          </p>
          <SidebarLinks role={role} pathname={pathname} />
        </div>

        <div className="border-t border-slate-200 p-4">
          <Button
            variant="outline"
            className="w-full justify-start"
            nativeButton={false}
            render={<Link href="/" />}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Marketplace
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger
                className="lg:hidden"
                render={
                  <Button variant="ghost" size="icon" aria-label="Open sidebar">
                    <Menu className="h-5 w-5" />
                  </Button>
                }
              />
              <SheetContent side="left" className="w-64 p-4">
                <SheetHeader className="mb-4">
                  <SheetTitle className="text-left capitalize">{role} Menu</SheetTitle>
                </SheetHeader>
                <SidebarLinks role={role} pathname={pathname} onNavigate={() => setOpen(false)} />
              </SheetContent>
            </Sheet>
            <h1 className="text-sm font-semibold capitalize text-slate-950 sm:text-base">
              {role} Portal
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden text-sm font-medium text-slate-700 sm:inline">
              {user?.name || "Account"}
            </span>
            <Avatar className="h-8 w-8">
              <AvatarImage src={user?.profileImage} alt={user?.name || "User"} />
              <AvatarFallback className="bg-teal-700 text-xs text-white">
                {(user?.name || role).slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
