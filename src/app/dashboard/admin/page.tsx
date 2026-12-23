"use client";

import { useEffect, useState } from "react";
import {
  Users,
  ShieldCheck,
  Package,
  ShoppingBag,
  Wallet,
  TrendingUp,
} from "lucide-react";
import { toast } from "react-toastify";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";

interface MonthlyTrend {
  month: string; // e.g. "2026-12"
  listings: number;
  orders: number;
}

interface AdminOverviewData {
  totalUsers: number;
  sellers: { pending: number; approved: number; total: number };
  listings: { active: number; pending: number; sold: number; total: number };
  totalOrders: number;
  totalRevenue: number;
  monthlyTrends: MonthlyTrend[];
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await apiFetch<AdminOverviewData>(
          "/api/admin/overview",
          { credentials: "include" }
        );
        if (active) setData(res);
      } catch (err) {
        if (active) {
          toast.error(
            err instanceof Error ? err.message : "Failed to load admin overview."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const cards = [
    {
      label: "Total Users",
      value: data?.totalUsers ?? 0,
      sub: "Registered buyer accounts",
      icon: Users,
    },
    {
      label: "Total Sellers",
      value: data?.sellers?.total ?? 0,
      sub: `${data?.sellers?.approved ?? 0} approved • ${data?.sellers?.pending ?? 0} pending`,
      icon: ShieldCheck,
    },
    {
      label: "Total Listings",
      value: data?.listings?.total ?? 0,
      sub: `${data?.listings?.active ?? 0} active • ${data?.listings?.pending ?? 0} pending • ${data?.listings?.sold ?? 0} sold`,
      icon: Package,
    },
    {
      label: "Total Orders",
      value: data?.totalOrders ?? 0,
      sub: "Across the marketplace",
      icon: ShoppingBag,
    },
    {
      label: "Total Revenue",
      value: `৳${(data?.totalRevenue ?? 0).toLocaleString("en-BD")}`,
      sub: "Confirmed platform volume",
      icon: Wallet,
    },
  ];

  const trends = data?.monthlyTrends || [];
  const maxTrendValue = Math.max(
    1,
    ...trends.flatMap((t) => [t.listings, t.orders])
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-950">
          Admin Overview
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Platform-wide metrics aggregated from MongoDB.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {cards.map(({ label, value, sub, icon: Icon }) => (
          <Card key={label} className="border-slate-200 bg-white">
            <CardContent className="flex items-start justify-between gap-2 p-5">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">{label}</p>
                {loading ? (
                  <Skeleton className="mt-2 h-7 w-16" />
                ) : (
                  <p className="mt-1 text-xl font-extrabold text-slate-950">
                    {value}
                  </p>
                )}
                <p className="mt-1 text-[11px] text-slate-500">{sub}</p>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                <Icon className="h-4 w-4" />
              </span>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-slate-200 bg-white">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-teal-700" />
            <CardTitle className="text-base font-semibold text-slate-950">
              Monthly Listing &amp; Order Trends
            </CardTitle>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-teal-600" /> Listings
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-slate-800" /> Orders
            </span>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <Skeleton className="h-48 w-full" />
          ) : trends.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-500">
              No monthly trend data yet.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
              {trends.map((t) => (
                <div
                  key={t.month}
                  className="flex flex-col items-center rounded-lg border border-slate-100 bg-slate-50/70 p-3"
                >
                  <div className="flex h-28 items-end gap-2">
                    <div
                      title={`Listings: ${t.listings}`}
                      style={{
                        height: `${Math.max(6, (t.listings / maxTrendValue) * 100)}%`,
                      }}
                      className="w-5 rounded-t bg-teal-600 transition-all"
                    />
                    <div
                      title={`Orders: ${t.orders}`}
                      style={{
                        height: `${Math.max(6, (t.orders / maxTrendValue) * 100)}%`,
                      }}
                      className="w-5 rounded-t bg-slate-800 transition-all"
                    />
                  </div>
                  <p className="mt-2 text-xs font-medium text-slate-700">
                    {t.month}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {t.listings}L / {t.orders}O
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}