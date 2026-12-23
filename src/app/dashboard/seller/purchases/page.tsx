"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag, ExternalLink } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";

interface PurchaseOrder {
  _id: string;
  listing?: {
    _id: string;
    title: string;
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

export default function SellerPurchasesPage() {
  const [purchases, setPurchases] = useState<PurchaseOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadPurchases() {
      try {
        const res = await apiFetch<{
          orders?: PurchaseOrder[];
          data?: PurchaseOrder[];
        }>("/api/orders/mine", { credentials: "include" });
        if (active) setPurchases(res.orders || res.data || []);
      } catch {
        if (active) setPurchases([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPurchases();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-950">
          My Purchases
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Items you have bought from other sellers on Bechedaw.com.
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
          ) : purchases.length === 0 ? (
            <div className="flex flex-col items-center p-12 text-center">
              <ShoppingBag className="h-10 w-10 text-slate-400" />
              <p className="mt-3 text-sm font-medium text-slate-700">
                You have not purchased any items yet.
              </p>
              <Button
                className="mt-4 bg-teal-700 text-white hover:bg-teal-800"
                nativeButton={false}
                render={<Link href="/listings" />}
              >
                Browse Marketplace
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
                  {purchases.map((order) => (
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
  );
}