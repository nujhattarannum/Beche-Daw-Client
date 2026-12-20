"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag, CheckCircle2, Star, Store, ArrowRight } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";

interface UserStats {
  totalOrders: number;
  deliveredOrders: number;
  totalReviews: number;
}

export default function UserDashboardPage() {
  const [stats, setStats] = useState<UserStats>({
    totalOrders: 0,
    deliveredOrders: 0,
    totalReviews: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadStats() {
      try {
        const res = await apiFetch<{ stats?: Partial<UserStats> }>(
          "/api/dashboard/user/overview",
          { credentials: "include" }
        );
        if (cancelled) return;
        setStats({
          totalOrders: res.stats?.totalOrders ?? 0,
          deliveredOrders: res.stats?.deliveredOrders ?? 0,
          totalReviews: res.stats?.totalReviews ?? 0,
        });
      } catch {
        // Keep default zeroes if backend endpoint isn't live yet
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadStats();
    return () => {
      cancelled = true;
    };
  }, []);

  const cards = [
    { label: "Total Orders", value: stats.totalOrders, icon: ShoppingBag },
    { label: "Delivered Orders", value: stats.deliveredOrders, icon: CheckCircle2 },
    { label: "Reviews Given", value: stats.totalReviews, icon: Star },
  ];

  return (
    <DashboardShell role="user">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-950">
            Buyer Overview
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Track your pre-owned purchases, deliveries, and seller reviews.
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-3">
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

        {/* Upgrade to Seller Banner */}
        <Card className="border-teal-200 bg-teal-50/60">
          <CardContent className="flex flex-wrap items-center justify-between gap-4 p-6">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-white">
                <Store className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-bold text-slate-950">Want to sell items too?</h3>
                <p className="text-sm text-slate-600">
                  Apply for a verified Seller account to list pre-owned goods and accept secure payments.
                </p>
              </div>
            </div>
            <Button
              className="bg-teal-700 text-white hover:bg-teal-800"
              nativeButton={false}
              render={<Link href="/dashboard/user/become-seller" />}
            >
              Become a Seller
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}