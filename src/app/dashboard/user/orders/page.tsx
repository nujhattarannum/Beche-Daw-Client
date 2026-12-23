"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag, Download, CheckCircle2, Eye } from "lucide-react";
import { toast } from "react-toastify";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";

interface BuyerOrder {
  _id: string;
  listingTitle?: string;
  listing?: { title?: string };
  amount: number;
  paymentStatus?: string;
  status: "pending" | "paid" | "shipped" | "delivered" | "cancelled";
  createdAt?: string;
}

export default function UserOrdersPage() {
  const [orders, setOrders] = useState<BuyerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ orders?: BuyerOrder[] }>("/api/user/orders", {
        credentials: "include",
      });
      setOrders(res.orders || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadOrders(), 0);
    return () => window.clearTimeout(timer);
  }, [loadOrders]);

  const handleMarkDelivered = async (orderId: string) => {
    setBusyId(orderId);
    try {
      await apiFetch(`/api/user/orders/${orderId}/deliver`, {
        method: "PATCH",
        credentials: "include",
      });
      toast.success("Order marked as delivered!");
      await loadOrders();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setBusyId(null);
    }
  };

  const downloadReceipt = (order: BuyerOrder) => {
    const content = [
      "Bechedaw.com — Payment Receipt",
      `Order ID: ${order._id}`,
      `Item: ${order.listing?.title || order.listingTitle || "Marketplace Item"}`,
      `Amount: BDT ${order.amount.toLocaleString("en-BD")}`,
      `Payment Status: ${order.paymentStatus || "paid"}`,
      `Order Status: ${order.status}`,
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `receipt-${order._id.slice(-8)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Receipt downloaded.");
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-950">
          My Orders
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Track deliveries, download receipts, and leave reviews after delivery.
        </p>
      </div>

      <Card className="overflow-hidden border-slate-200 bg-white">
        <CardContent className="p-0">
          {loading ? (
            <div className="space-y-3 p-6">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center p-12 text-center">
              <ShoppingBag className="h-10 w-10 text-slate-400" />
              <p className="mt-3 text-sm font-medium text-slate-700">
                You have not placed any orders yet.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Order ID</th>
                    <th className="px-4 py-3 font-semibold">Listing</th>
                    <th className="px-4 py-3 font-semibold">Amount</th>
                    <th className="px-4 py-3 font-semibold">Payment</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {orders.map((o) => {
                    const payment =
                      o.paymentStatus || (o.status === "pending" ? "pending" : "paid");
                    return (
                      <tr key={o._id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-mono text-xs text-slate-700">
                          #{o._id.slice(-8)}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-950">
                          {o.listing?.title || o.listingTitle || "Marketplace Item"}
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          ৳{o.amount.toLocaleString("en-BD")}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className="capitalize">
                            {payment}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className="capitalize">
                            {o.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex justify-end gap-1.5">
                            <Button
                              size="sm"
                              variant="outline"
                              nativeButton={false}
                              render={<Link href={`/dashboard/user/orders/${o._id}`} />}
                            >
                              <Eye className="mr-1 h-3.5 w-3.5" />
                              Details
                            </Button>
                            {payment === "paid" && (
                              <Button
                                size="icon-sm"
                                variant="ghost"
                                onClick={() => downloadReceipt(o)}
                                aria-label="Download receipt"
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                            )}
                            {o.status === "shipped" && (
                              <Button
                                size="sm"
                                disabled={busyId === o._id}
                                onClick={() => handleMarkDelivered(o._id)}
                                className="bg-teal-700 text-white hover:bg-teal-800"
                              >
                                <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                                Delivered
                              </Button>
                            )}
                            {o.status === "delivered" && (
                              <Button
                                size="sm"
                                className="bg-teal-700 text-white hover:bg-teal-800"
                                nativeButton={false}
                                render={
                                  <Link href={`/dashboard/user/reviews?orderId=${o._id}`} />
                                }
                              >
                                Review
                              </Button>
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