"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag, ExternalLink } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";

interface OrderItem {
  _id: string;
  listing?: {
    _id: string;
    title: string;
    images?: string[];
  };
  amount: number;
  status: "pending" | "paid" | "shipped" | "delivered" | "cancelled";
  createdAt?: string;
}

const statusStyles: Record<string, string> = {
  paid: "bg-teal-50 text-teal-800 border-teal-200",
  delivered: "bg-emerald-50 text-emerald-800 border-emerald-200",
  shipped: "bg-blue-50 text-blue-800 border-blue-200",
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

export default function UserOrdersPage() {
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadOrders() {
      try {
        const res = await apiFetch<{ orders?: OrderItem[]; data?: OrderItem[] }>(
          "/api/orders/mine",
          { credentials: "include" }
        );
        if (!cancelled) setOrders(res.orders || res.data || []);
      } catch {
        if (!cancelled) setOrders([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadOrders();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <DashboardShell role="user">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-950">
            My Orders
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Track your pre-owned purchases and delivery status.
          </p>
        </div>

        <Card className="overflow-hidden border-slate-200 bg-white">
          <CardContent className="p-0">
            {loading ? (
              <div className="space-y-3 p-6">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : orders.length === 0 ? (
              <div className="flex flex-col items-center p-12 text-center">
                <ShoppingBag className="h-10 w-10 text-slate-400" />
                <p className="mt-3 text-sm font-medium text-slate-700">
                  You have not placed any orders yet.
                </p>
                <Button
                  className="mt-4 bg-teal-700 text-white hover:bg-teal-800"
                  nativeButton={false}
                  render={<Link href="/listings" />}
                >
                  Browse Listings
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Item</th>
                      <th className="px-4 py-3 font-semibold">Amount</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 font-semibold">Date</th>
                      <th className="px-4 py-3 font-semibold text-right">View</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {orders.map((order) => (
                      <tr key={order._id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-medium text-slate-950">
                          {order.listing?.title || "Marketplace Item"}
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          ৳{order.amount.toLocaleString("en-BD")}
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant="outline"
                            className={`capitalize ${statusStyles[order.status] || statusStyles.pending}`}
                          >
                            {order.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-slate-500">
                          {order.createdAt
                            ? new Date(order.createdAt).toLocaleDateString("en-BD")
                            : "—"}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {order.listing?._id && (
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              nativeButton={false}
                              render={<Link href={`/listings/${order.listing._id}`} />}
                              aria-label="View listing"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                          )}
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
    </DashboardShell>
  );
}