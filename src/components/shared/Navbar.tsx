"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Menu,
  ShieldCheck,
  LayoutDashboard,
  Package,
  ShoppingBag,
  Settings,
  LogOut,
} from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useSession, signOut } from "@/lib/auth-client";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/listings" },
  { label: "Categories", href: "/categories" },
  { label: "About Us", href: "/aboutUs" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  const user = session?.user as
    | {
        name: string;
        email: string;
        image?: string | null;
        role?: "admin" | "seller" | "user";
      }
    | undefined;

  const dashboardHref =
    user?.role === "admin"
      ? "/dashboard/admin"
      : user?.role === "seller"
        ? "/dashboard/seller"
        : "/dashboard/user";

  const ordersHref =
    user?.role === "admin"
      ? "/dashboard/admin/orders"
      : user?.role === "seller"
        ? "/dashboard/seller/purchases"
        : "/dashboard/user/orders";

  const profileHref =
    user?.role === "admin" ? "/dashboard/admin" : `${dashboardHref}/profile`;

  const initials = (user?.name || user?.email || "U")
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

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    if (!q) return;
    setOpen(false);
    router.push(`/listings?search=${encodeURIComponent(q)}`);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-white">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-950">
            Bechedaw<span className="text-teal-700">.com</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-600 transition-colors hover:text-teal-700"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <form onSubmit={onSearch} className="relative hidden w-64 md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search pre-owned items..."
            className="rounded-full bg-slate-50 pl-9 focus-visible:ring-teal-700"
          />
        </form>

        {/* Desktop Auth Area */}
        <div className="hidden items-center gap-2 md:flex">
          {isPending ? (
            <div className="h-9 w-24 animate-pulse rounded-full bg-slate-100" />
          ) : !user ? (
            <>
              <Button
                variant="ghost"
                nativeButton={false}
                render={<Link href="/login" />}
              >
                Login
              </Button>
              <Button
                className="bg-teal-700 text-white hover:bg-teal-800"
                nativeButton={false}
                render={<Link href="/register" />}
              >
                Register
              </Button>
            </>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="outline"
                    className="gap-2 rounded-full border-teal-200 bg-white pl-1.5 pr-3 text-slate-900 hover:border-teal-500 hover:bg-teal-50"
                  >
                    <Avatar className="h-7 w-7">
                      <AvatarImage
                        src={user.image || undefined}
                        alt={user.name}
                      />
                      <AvatarFallback className="bg-teal-700 text-xs text-white">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <span className="max-w-[110px] truncate text-sm">
                      {user.name}
                    </span>
                  </Button>
                }
              />

              <DropdownMenuContent
                align="end"
                sideOffset={8}
                className="z-[100] w-64 rounded-xl border border-teal-200 bg-white p-2 text-slate-900 opacity-100 shadow-xl"
              >
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="flex flex-col gap-1 rounded-lg bg-teal-50 px-3 py-3">
                    <span className="truncate font-semibold text-teal-900">
                      {user.name}
                    </span>
                    <span className="truncate text-xs font-normal text-slate-600">
                      {user.email}
                    </span>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>

                <DropdownMenuSeparator className="my-2 bg-teal-100" />

                <DropdownMenuItem
                  render={<Link href={dashboardHref} />}
                  className="cursor-pointer rounded-lg px-3 py-2 text-slate-700 focus:bg-teal-50 focus:text-teal-800"
                >
                  <LayoutDashboard className="mr-2 h-4 w-4 text-teal-700" />
                  Dashboard
                </DropdownMenuItem>

                {user.role === "seller" && (
                  <DropdownMenuItem
                    render={<Link href="/dashboard/seller/listings" />}
                    className="cursor-pointer rounded-lg px-3 py-2 text-slate-700 focus:bg-teal-50 focus:text-teal-800"
                  >
                    <Package className="mr-2 h-4 w-4 text-teal-700" />
                    My Listings
                  </DropdownMenuItem>
                )}

                <DropdownMenuItem
                  render={<Link href={ordersHref} />}
                  className="cursor-pointer rounded-lg px-3 py-2 text-slate-700 focus:bg-teal-50 focus:text-teal-800"
                >
                  <ShoppingBag className="mr-2 h-4 w-4 text-teal-700" />
                  My Orders
                </DropdownMenuItem>

                <DropdownMenuItem
                  render={<Link href={profileHref} />}
                  className="cursor-pointer rounded-lg px-3 py-2 text-slate-700 focus:bg-teal-50 focus:text-teal-800"
                >
                  <Settings className="mr-2 h-4 w-4 text-teal-700" />
                  Profile Settings
                </DropdownMenuItem>

                <DropdownMenuSeparator className="my-2 bg-teal-100" />

                <DropdownMenuItem
                  onClick={handleLogout}
                  className="cursor-pointer rounded-lg px-3 py-2 text-red-600 focus:bg-red-50 focus:text-red-700"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* Mobile Hamburger Menu */}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            className="md:hidden"
            render={
              <Button variant="ghost" size="icon" aria-label="Open menu">
                <Menu className="h-5 w-5" />
              </Button>
            }
          />
          <SheetContent side="right" className="w-80 overflow-y-auto">
            <SheetHeader>
              <SheetTitle className="text-left">Bechedaw.com</SheetTitle>
            </SheetHeader>
            <form onSubmit={onSearch} className="relative mt-4">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search listings..."
                className="pl-9"
              />
            </form>
            <div className="mt-5 flex flex-col gap-1">
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <div className="mt-6 border-t border-slate-200 pt-5">
              {!user ? (
                <div className="flex flex-col gap-2">
                  <Button
                    variant="outline"
                    nativeButton={false}
                    onClick={() => setOpen(false)}
                    render={<Link href="/login" />}
                  >
                    Login
                  </Button>
                  <Button
                    className="bg-teal-700 text-white hover:bg-teal-800"
                    nativeButton={false}
                    onClick={() => setOpen(false)}
                    render={<Link href="/register" />}
                  >
                    Register
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 px-2">
                    <Avatar className="h-9 w-9">
                      <AvatarImage
                        src={user.image || undefined}
                        alt={user.name}
                      />
                      <AvatarFallback className="bg-teal-700 text-xs text-white">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <Link
                      href={dashboardHref}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      Dashboard
                    </Link>
                    {user.role === "seller" && (
                      <Link
                        href="/dashboard/seller/listings"
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                      >
                        <Package className="h-4 w-4" />
                        My Listings
                      </Link>
                    )}
                    <Link
                      href={ordersHref}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      My Orders
                    </Link>
                    <Link
                      href={profileHref}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                    >
                      <Settings className="h-4 w-4" />
                      Profile Settings
                    </Link>
                    <Button
                      variant="destructive"
                      onClick={handleLogout}
                      className="mt-2 w-full justify-start"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Logout
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}