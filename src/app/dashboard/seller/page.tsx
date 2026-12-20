"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package, CheckCircle2, Receipt, Wallet, PlusCircle } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import PendingSellerGate from "@/components/dashboard/PendingSellerGate";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import type { SellerStatus } from "@/lib/types";

interface SellerStats {
  totalListings: number;
  approvedListings: number;
  totalSales: number;
  revenue: number;
}

export default function SellerDashboardPage() {
  const [sellerStatus, setSellerStatus] = useState<SellerStatus>("approved");
  const [stats, setStats] = useState<SellerStats>({
    totalListings: 0,
    approvedListings: 0,
    totalSales: 0,
    revenue: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadSellerDashboard() {
      try {
        const res = await apiFetch<{
          sellerStatus?: SellerStatus;
          stats?: Partial<SellerStats>;
        }>("/api/dashboard/seller/overview", { credentials: "include" });

        if (cancelled) return;
        if (res.sellerStatus) setSellerStatus(res.sellerStatus);
        setStats({
          totalListings: res.stats?.totalListings ?? 0,
          approvedListings: res.stats?.approvedListings ?? 0,
          totalSales: res.stats?.totalSales ?? 0,
          revenue: res.stats?.revenue ?? 0,
        });
      } catch {
        // Fallback keeps layout intact during frontend development
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadSellerDashboard();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!loading && sellerStatus !== "approved") {
    return (
      <DashboardShell role="seller">
        <PendingSellerGate status={sellerStatus} />
      </DashboardShell>
    );
  }

  const cards = [
    { label: "Total Listings", value: stats.totalListings, icon: Package },
    { label: "Approved Listings", value: stats.approvedListings, icon: CheckCircle2 },
    { label: "Total Sales", value: stats.totalSales, icon: Receipt },
    {
      label: "Total Revenue",
      value: `৳${stats.revenue.toLocaleString("en-BD")}`,
      icon: Wallet,
    },
  ];

  return (
    <DashboardShell role="seller">
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-950">
              Seller Overview
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Manage your listings, monitor sales, and track earnings.
            </p>
          </div>
          <Button
            className="bg-teal-700 text-white hover:bg-teal-800"
            nativeButton={false}
            render={<Link href="/dashboard/seller/listings/create" />}
          >
            <PlusCircle className="mr-2 h-4 w-4" />
            Create Listing
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(({ label, value, icon: Icon }) => (
            <Card key={label} className="border-slate-200 bg-white">
              <CardContent className="flex items-center justify-between p-6">
                <div>
                  <p className="text-sm font-medium text-slate-500">{label}</p>
                  {loading ? (
                    <Skeleton className="mt-2 h-8 w-20" />
                  ) : (
                    <p className="mt-1 text-2xl font-extrabold text-slate-950">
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
      </div>
    </DashboardShell>
  );
}