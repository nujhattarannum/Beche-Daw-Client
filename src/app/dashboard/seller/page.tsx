"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  ShoppingBag,
  Wallet,
  Truck,
  PlusCircle,
  ExternalLink,
} from "lucide-react";
import PendingSellerGate from "@/components/dashboard/PendingSellerGate";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import type { SellerStatus } from "@/lib/types";

interface RecentOrder {
  _id: string;
  listingTitle?: string;
  listing?: { title?: string };
  buyerName?: string;
  buyerEmail?: string;
  amount: number;
  status: "pending" | "paid" | "shipped" | "delivered" | "cancelled";
  createdAt?: string;
}

interface SellerStats {
  totalListings: number;
  activeListings: number;
  pendingListings: number;
  soldListings: number;
  totalOrders: number;
  revenue: number;
  pendingShipments: number;
}

const statusStyles: Record<string, string> = {
  paid: "bg-teal-50 text-teal-800 border-teal-200",
  delivered: "bg-emerald-50 text-emerald-800 border-emerald-200",
  shipped: "bg-blue-50 text-blue-800 border-blue-200",
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

export default function SellerDashboardPage() {
  const [sellerStatus, setSellerStatus] = useState<SellerStatus>("approved");
  const [stats, setStats] = useState<SellerStats>({
    totalListings: 0,
    activeListings: 0,
    pendingListings: 0,
    soldListings: 0,
    totalOrders: 0,
    revenue: 0,
    pendingShipments: 0,
  });
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadSellerDashboard() {
      try {
        const res = await apiFetch<{
          sellerStatus?: SellerStatus;
          stats?: Partial<SellerStats> & {
            approvedListings?: number;
            totalSales?: number;
          };
          recentOrders?: RecentOrder[];
        }>("/api/dashboard/seller/overview", { credentials: "include" });

        if (cancelled) return;
        if (res.sellerStatus) setSellerStatus(res.sellerStatus);

        setStats({
          totalListings: res.stats?.totalListings ?? 0,
          activeListings:
            res.stats?.activeListings ?? res.stats?.approvedListings ?? 0,
          pendingListings: res.stats?.pendingListings ?? 0,
          soldListings: res.stats?.soldListings ?? 0,
          totalOrders: res.stats?.totalOrders ?? res.stats?.totalSales ?? 0,
          revenue: res.stats?.revenue ?? 0,
          pendingShipments: res.stats?.pendingShipments ?? 0,
        });
        setRecentOrders(res.recentOrders || []);
      } catch {
        // Keeps empty layout intact if overview endpoint is not wired yet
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
    return <PendingSellerGate status={sellerStatus} />;
  }

  const cards = [
    {
      label: "Total Listings",
      value: stats.totalListings,
      subtext: `${stats.activeListings} active • ${stats.pendingListings} pending • ${stats.soldListings} sold`,
      icon: Package,
    },
    {
      label: "Total Orders Received",
      value: stats.totalOrders,
      subtext: "All buyer orders for your items",
      icon: ShoppingBag,
    },
    {
      label: "Total Sales Revenue",
      value: `৳${stats.revenue.toLocaleString("en-BD")}`,
      subtext: "From confirmed & delivered sales",
      icon: Wallet,
    },
    {
      label: "Pending Shipments",
      value: stats.pendingShipments,
      subtext: "Paid orders awaiting dispatch",
      icon: Truck,
    },
  ];

  return (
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
        {cards.map(({ label, value, subtext, icon: Icon }) => (
          <Card key={label} className="border-slate-200 bg-white">
            <CardContent className="flex items-start justify-between gap-3 p-6">
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-500">{label}</p>
                {loading ? (
                  <Skeleton className="mt-2 h-8 w-20" />
                ) : (
                  <p className="mt-1 text-2xl font-extrabold text-slate-950">
                    {value}
                  </p>
                )}
                <p className="mt-1.5 text-xs text-slate-500">{subtext}</p>
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <Icon className="h-5 w-5" />
              </span>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="overflow-hidden border-slate-200 bg-white">
        <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-slate-100">
          <CardTitle className="text-base font-semibold text-slate-950">
            Recent Orders
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href="/dashboard/seller/sales" />}
          >
            View All Sales
            <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="space-y-3 p-6">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No recent orders received yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Item</th>
                    <th className="px-4 py-3 font-semibold">Buyer</th>
                    <th className="px-4 py-3 font-semibold">Amount</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {recentOrders.map((order) => (
                    <tr key={order._id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-medium text-slate-950">
                        {order.listing?.title ||
                          order.listingTitle ||
                          "Marketplace Item"}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {order.buyerName || order.buyerEmail || "Buyer"}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        ৳{order.amount.toLocaleString("en-BD")}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant="outline"
                          className={`capitalize ${
                            statusStyles[order.status] || statusStyles.pending
                          }`}
                        >
                          {order.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleDateString("en-BD")
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}