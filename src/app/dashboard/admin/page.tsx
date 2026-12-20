"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  ShieldCheck,
  Package,
  ShoppingBag,
  Clock,
  ArrowRight,
} from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";

interface AdminStats {
  totalUsers: number;
  pendingSellers: number;
  pendingListings: number;
  totalOrders: number;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    pendingSellers: 0,
    pendingListings: 0,
    totalOrders: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadAdminOverview() {
      try {
        const res = await apiFetch<{ stats?: Partial<AdminStats> }>(
          "/api/dashboard/admin/overview",
          { credentials: "include" }
        );
        if (cancelled) return;
        setStats({
          totalUsers: res.stats?.totalUsers ?? 0,
          pendingSellers: res.stats?.pendingSellers ?? 0,
          pendingListings: res.stats?.pendingListings ?? 0,
          totalOrders: res.stats?.totalOrders ?? 0,
        });
      } catch {
        // Keep default zeroes until backend aggregation route is connected
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadAdminOverview();
    return () => {
      cancelled = true;
    };
  }, []);

  const cards = [
    { label: "Total Users", value: stats.totalUsers, icon: Users },
    { label: "Pending Sellers", value: stats.pendingSellers, icon: Clock },
    { label: "Pending Listings", value: stats.pendingListings, icon: Package },
    { label: "Total Orders", value: stats.totalOrders, icon: ShoppingBag },
  ];

  const actions = [
    {
      title: "Review Seller Applications",
      desc: "Approve or reject pending seller accounts.",
      href: "/dashboard/admin/sellers",
      icon: ShieldCheck,
    },
    {
      title: "Moderate Listings",
      desc: "Approve new pre-owned items before they go live.",
      href: "/dashboard/admin/listings",
      icon: Package,
    },
  ];

  return (
    <DashboardShell role="admin">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-950">
            Admin Overview
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Monitor marketplace health, seller approvals, and listing moderation.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(({ label, value, icon: Icon }) => (
            <Card key={label} className="border-slate-200 bg-white">
              <CardContent className="flex items-center justify-between p-6">
                <div>
                  <p className="text-sm font-medium text-slate-500">{label}</p>
                  {loading ? (
                    <Skeleton className="mt-2 h-8 w-16" />
                  ) : (
                    <p className="mt-1 text-3xl font-extrabold text-slate-950">
                      {value}
                    </p>
                  )}
                </div>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  <Icon className="h-5 w-5" />
                </span>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {actions.map(({ title, desc, href, icon: Icon }) => (
            <Card key={href} className="border-slate-200 bg-white">
              <CardContent className="flex items-center justify-between gap-4 p-6">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-white">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-bold text-slate-950">{title}</h3>
                    <p className="text-sm text-slate-600">{desc}</p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={<Link href={href} />}
                >
                  Open
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}