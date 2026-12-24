"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
  LogOut,
} from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { signOut, useSession } from "@/lib/auth-client";
import PendingSellerGate from "@/components/dashboard/PendingSellerGate";
import type { SessionUser, UserRole, SellerStatus } from "@/lib/types";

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
    {
      label: "Become a Seller",
      href: "/dashboard/user/become-seller",
      icon: Store,
    },
    { label: "Profile", href: "/dashboard/user/profile", icon: User },
  ],

  seller: [
    { label: "Overview", href: "/dashboard/seller", icon: LayoutDashboard },
    {
      label: "My Listings",
      href: "/dashboard/seller/listings",
      icon: Package,
    },
    {
      label: "Create Listing",
      href: "/dashboard/seller/listings/create",
      icon: PlusCircle,
    },
    { label: "My Sales", href: "/dashboard/seller/sales", icon: Receipt },
    {
      label: "My Purchases",
      href: "/dashboard/seller/purchases",
      icon: ShoppingBag,
    },
    { label: "Profile", href: "/dashboard/seller/profile", icon: User },
  ],

  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Manage Users", href: "/dashboard/admin/users", icon: Users },
    {
      label: "Manage Sellers",
      href: "/dashboard/admin/sellers",
      icon: ShieldCheck,
    },
    {
      label: "Manage Listings",
      href: "/dashboard/admin/listings",
      icon: Package,
    },
    { label: "Categories", href: "/dashboard/admin/categories", icon: Tags },
    { label: "Orders", href: "/dashboard/admin/orders", icon: ShoppingBag },
    {
      label: "Transactions",
      href: "/dashboard/admin/transactions",
      icon: CreditCard,
    },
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
  user: propUser,
  children,
}: {
  role: UserRole;
  user?: SessionUser | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [open, setOpen] = useState(false);

  const { data: session, isPending } = useSession();

  const sessionUser = session?.user as
    | {
        id?: string;
        name?: string;
        email?: string;
        image?: string | null;
        role?: UserRole;
        sellerStatus?: SellerStatus;
        profileImage?: string;
      }
    | undefined;

  const activeUser = sessionUser ?? propUser ?? null;

  const actualRole = activeUser?.role ?? role;
  const sellerStatus =
    activeUser?.sellerStatus ?? propUser?.sellerStatus ?? undefined;

  const isApprovedSeller =
    actualRole === "seller" && sellerStatus === "approved";

  // Show Seller Portal UI ONLY when role is seller AND admin approved it
  const displayRole: UserRole =
    actualRole === "admin"
      ? "admin"
      : isApprovedSeller
        ? "seller"
        : "user";

  const isSellerRoute = pathname.startsWith("/dashboard/seller");
  const isAdminRoute = pathname.startsWith("/dashboard/admin");
  const isUserRoute = pathname.startsWith("/dashboard/user");

  // Redirect users who try to access another role's dashboard.
  useEffect(() => {
    if (isPending || !activeUser) return;

    if (isAdminRoute && actualRole !== "admin") {
      router.replace(`/dashboard/${displayRole}`);
      return;
    }

    if (isSellerRoute && actualRole !== "seller") {
      router.replace(`/dashboard/${displayRole}`);
      return;
    }

    if (isUserRoute && actualRole === "admin") {
      router.replace("/dashboard/admin");
    }
  }, [
    isPending,
    activeUser,
    actualRole,
    displayRole,
    isAdminRoute,
    isSellerRoute,
    isUserRoute,
    router,
  ]);

  const displayName =
    activeUser?.name || activeUser?.email || "Account";

  const avatarSrc = activeUser?.profileImage || undefined;

  const initials = (activeUser?.name || activeUser?.email || displayRole)
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    try {
      await signOut();

      setOpen(false);
      toast.success("Logged out successfully.");

      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Failed to log out. Please try again.");
    }
  };

  const profileHref =
    displayRole === "admin"
      ? "/dashboard/admin"
      : `/dashboard/${displayRole}/profile`;

  // Wait until the authenticated session is available.
  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-teal-700 border-t-transparent" />
      </div>
    );
  }

  // Do not render another role's dashboard while redirecting.
  if (
    !activeUser ||
    (isAdminRoute && actualRole !== "admin") ||
    (isSellerRoute && actualRole !== "seller") ||
    (isUserRoute && actualRole === "admin")
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-teal-700 border-t-transparent" />
      </div>
    );
  }

  // Pending and rejected sellers cannot access seller dashboard pages.
  if (isSellerRoute && sellerStatus !== "approved") {
    return (
      <div className="min-h-screen bg-slate-50 p-4 sm:p-8">
        <div className="mx-auto flex min-h-[80vh] max-w-4xl items-center justify-center">
          <PendingSellerGate
            status={sellerStatus === "rejected" ? "rejected" : "pending"}
          />
        </div>
      </div>
    );
  }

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
            {displayRole} Dashboard
          </p>

          <SidebarLinks role={displayRole} pathname={pathname} />
        </div>

        <div className="space-y-2 border-t border-slate-200 p-4">
          <Button
            type="button"
            variant="ghost"
            onClick={handleLogout}
            className="w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>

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
            {/* Mobile Sidebar */}
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger
                className="lg:hidden"
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Open sidebar"
                  >
                    <Menu className="h-5 w-5" />
                  </Button>
                }
              />

              <SheetContent side="left" className="flex w-64 flex-col p-4">
                <SheetHeader className="mb-4">
                  <SheetTitle className="text-left capitalize">
                    {displayRole} Menu
                  </SheetTitle>
                </SheetHeader>

                <div className="flex-1 overflow-y-auto">
                  <SidebarLinks
                    role={displayRole}
                    pathname={pathname}
                    onNavigate={() => setOpen(false)}
                  />
                </div>

                <div className="mt-4 space-y-2 border-t border-slate-200 pt-4">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleLogout}
                    className="w-full justify-start text-red-600 hover:bg-red-50 hover:text-red-700"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </Button>

                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    nativeButton={false}
                    onClick={() => setOpen(false)}
                    render={<Link href="/" />}
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Marketplace
                  </Button>
                </div>
              </SheetContent>
            </Sheet>

            <h1 className="text-sm font-semibold capitalize text-slate-950 sm:text-base">
              {displayRole} Portal
            </h1>
          </div>

          {/* User Profile */}
          <Link
            href={profileHref}
            className="flex items-center gap-2.5 rounded-full py-1 pl-2 pr-1 transition-colors hover:bg-slate-50"
          >
            <div className="hidden text-right leading-tight sm:block">
              <p className="text-sm font-medium text-slate-900">
                {displayName}
              </p>

              {activeUser?.email && (
                <p className="text-[11px] text-slate-500">
                  {activeUser.email}
                </p>
              )}
            </div>

            <Avatar className="h-8 w-8">
              <AvatarImage src={avatarSrc} alt={displayName} />

              <AvatarFallback className="bg-teal-700 text-xs font-semibold text-white">
                {initials}
              </AvatarFallback>
            </Avatar>
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}