"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Receipt, ExternalLink, Truck, CheckCircle2 } from "lucide-react";
import { toast } from "react-toastify";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";

interface SaleOrder {
  _id: string;
  listing?: {
    _id: string;
    title: string;
  };
  buyerName?: string;
  buyerEmail?: string;
  amount: number;
  paymentStatus?: "pending" | "paid" | "failed" | "refunded";
  status: "pending" | "paid" | "shipped" | "delivered" | "cancelled";
  createdAt?: string;
}

const paymentStyles: Record<string, string> = {
  paid: "bg-teal-50 text-teal-800 border-teal-200",
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  failed: "bg-red-50 text-red-700 border-red-200",
  refunded: "bg-slate-100 text-slate-700 border-slate-200",
};

const orderStyles: Record<string, string> = {
  paid: "bg-teal-50 text-teal-800 border-teal-200",
  shipped: "bg-blue-50 text-blue-800 border-blue-200",
  delivered: "bg-emerald-50 text-emerald-800 border-emerald-200",
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

export default function SellerSalesPage() {
  const [sales, setSales] = useState<SaleOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchSales = async () => {
      try {
        const res = await apiFetch<{
          orders?: SaleOrder[];
          sales?: SaleOrder[];
          data?: SaleOrder[];
        }>("/api/orders/sales", {
          credentials: "include",
        });

        if (!cancelled) {
          setSales(res.orders || res.sales || res.data || []);
        }
      } catch {
        if (!cancelled) setSales([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    const timer = window.setTimeout(() => {
      void fetchSales();
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  const handleStatusChange = async (
    orderId: string,
    status: "shipped" | "delivered"
  ) => {
    setUpdatingId(orderId);
    try {
      await apiFetch(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        credentials: "include",
        body: JSON.stringify({ status }),
      });

      setSales((prev) =>
        prev.map((item) =>
          item._id === orderId ? { ...item, status } : item
        )
      );

      toast.success(`Order marked as ${status}.`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const totalRevenue = sales
    .filter((sale) => sale.status === "paid" || sale.status === "shipped" || sale.status === "delivered")
    .reduce((sum, sale) => sum + (sale.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-950">
            My Sales
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Track buyer orders, payment status, and mark items as shipped or delivered.
          </p>
        </div>

        <Card className="border-slate-200 bg-white px-4 py-2.5">
          <p className="text-xs font-medium text-slate-500">
            Total Revenue
          </p>
          <p className="text-lg font-bold text-teal-700">
            ৳{totalRevenue.toLocaleString("en-BD")}
          </p>
        </Card>
      </div>

      <Card className="overflow-hidden border-slate-200 bg-white">
        <CardContent className="p-0">
          {loading ? (
            <div className="space-y-3 p-6">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : sales.length === 0 ? (
            <div className="flex flex-col items-center p-12 text-center">
              <Receipt className="h-10 w-10 text-slate-400" />
              <p className="mt-3 text-sm font-medium text-slate-700">
                No sales yet.
              </p>
              <Button
                className="mt-4 bg-teal-700 text-white hover:bg-teal-800"
                nativeButton={false}
                render={<Link href="/dashboard/seller/listings/create" />}
              >
                Create a Listing
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Item</th>
                    <th className="px-4 py-3 font-semibold">Buyer Info</th>
                    <th className="px-4 py-3 font-semibold">Amount</th>
                    <th className="px-4 py-3 font-semibold">Payment</th>
                    <th className="px-4 py-3 font-semibold">Order Status</th>
                    <th className="px-4 py-3 font-semibold">Date</th>
                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200">
                  {sales.map((order) => {
                    const paymentStatus =
                      order.paymentStatus ||
                      (order.status === "paid" ||
                      order.status === "shipped" ||
                      order.status === "delivered"
                        ? "paid"
                        : "pending");

                    return (
                      <tr key={order._id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-medium text-slate-950">
                          <div className="flex items-center gap-1.5">
                            <span>
                              {order.listing?.title || "Marketplace Item"}
                            </span>
                            {order.listing?._id && (
                              <Link
                                href={`/listings/${order.listing._id}`}
                                className="text-slate-400 hover:text-teal-700"
                                aria-label="View listing"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </Link>
                            )}
                          </div>
                        </td>

                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-900">
                            {order.buyerName || "Buyer"}
                          </p>
                          {order.buyerEmail && (
                            <p className="text-xs text-slate-500">
                              {order.buyerEmail}
                            </p>
                          )}
                        </td>

                        <td className="px-4 py-3 text-slate-700">
                          ৳{(order.amount || 0).toLocaleString("en-BD")}
                        </td>

                        <td className="px-4 py-3">
                          <Badge
                            variant="outline"
                            className={`capitalize ${
                              paymentStyles[paymentStatus] ||
                              paymentStyles.pending
                            }`}
                          >
                            {paymentStatus}
                          </Badge>
                        </td>

                        <td className="px-4 py-3">
                          <Badge
                            variant="outline"
                            className={`capitalize ${
                              orderStyles[order.status] || orderStyles.pending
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

                        <td className="px-4 py-3 text-right">
                          <div className="flex justify-end gap-1.5">
                            {order.status === "paid" && (
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={updatingId === order._id}
                                onClick={() =>
                                  handleStatusChange(order._id, "shipped")
                                }
                                className="border-blue-200 text-blue-700 hover:bg-blue-50"
                              >
                                <Truck className="mr-1 h-3.5 w-3.5" />
                                Ship
                              </Button>
                            )}
                            {(order.status === "paid" ||
                              order.status === "shipped") && (
                              <Button
                                size="sm"
                                disabled={updatingId === order._id}
                                onClick={() =>
                                  handleStatusChange(order._id, "delivered")
                                }
                                className="bg-teal-700 text-white hover:bg-teal-800"
                              >
                                <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                                Deliver
                              </Button>
                            )}
                            {(order.status === "delivered" ||
                              order.status === "cancelled" ||
                              order.status === "pending") && (
                              <span className="text-xs text-slate-400">—</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}