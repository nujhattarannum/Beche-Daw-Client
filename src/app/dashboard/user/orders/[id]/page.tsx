"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Download, Star } from "lucide-react";
import { toast } from "react-toastify";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";

interface OrderDetail {
  _id: string;
  listingTitle?: string;
  sellerName?: string;
  sellerEmail?: string;
  amount: number;
  paymentStatus?: string;
  status:
    | "pending"
    | "confirmed"
    | "paid"
    | "shipped"
    | "delivered"
    | "cancelled";
  createdAt?: string;
  deliveredAt?: string;
}

function OrderDetailsContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = params?.id;

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [hasReview, setHasReview] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadOrder = useCallback(async () => {
    if (!id) return;
    try {
      const res = await apiFetch<{ order: OrderDetail; hasReview: boolean }>(
        `/api/user/orders/${id}`,
        { credentials: "include" }
      );
      setOrder(res.order);
      setHasReview(Boolean(res.hasReview));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load order.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadOrder(), 0);
    return () => window.clearTimeout(timer);
  }, [loadOrder]);

  useEffect(() => {
    if (!id) return;
    const paymentState = searchParams.get("payment");
    if (!paymentState) return;

    if (paymentState === "success") {
      toast.success("Payment successful! Your order is confirmed.");
    } else if (paymentState === "failed") {
      toast.error("Payment failed or was not completed.");
    } else if (paymentState === "invalid") {
      toast.error("This order is invalid or cancelled.");
    }

    router.replace(`/dashboard/user/orders/${id}`);
  }, [id, router, searchParams]);

  const handleMarkDelivered = async () => {
    if (!id) return;
    setSubmitting(true);
    try {
      await apiFetch(`/api/user/orders/${id}/deliver`, {
        method: "PATCH",
        credentials: "include",
      });
      toast.success("Order marked as delivered!");
      await loadOrder();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update order.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadReceipt = () => {
    if (!order) return;
    const text = [
      "Bechedaw.com Receipt",
      `Order ID: ${order._id}`,
      `Item: ${order.listingTitle || "Marketplace Item"}`,
      `Amount: BDT ${order.amount.toLocaleString("en-BD")}`,
      `Payment Status: ${order.paymentStatus || "paid"}`,
      `Status: ${order.status}`,
    ].join("\n");
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `receipt-${order._id.slice(-8)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Receipt downloaded.");
  };

  const timelineSteps = ["pending", "confirmed", "shipped", "delivered"];
  const normalizedStatus =
    order?.status === "paid" ? "confirmed" : order?.status;
  const currentIndex = normalizedStatus
    ? timelineSteps.indexOf(normalizedStatus)
    : -1;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/dashboard/user/orders"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-teal-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Orders
      </Link>

      {loading ? (
        <Skeleton className="h-72 w-full rounded-xl" />
      ) : !order ? (
        <Card className="border-slate-200 bg-white">
          <CardContent className="p-8 text-center text-sm text-slate-500">
            Order not found.
          </CardContent>
        </Card>
      ) : (
        <Card className="border-slate-200 bg-white">
          <CardHeader className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100">
            <div>
              <CardTitle className="text-xl font-bold text-slate-950">
                {order.listingTitle || "Marketplace Item"}
              </CardTitle>
              <p className="font-mono text-xs text-slate-500">
                Order #{order._id}
              </p>
            </div>
            <div className="flex gap-2">
              <Badge variant="outline" className="capitalize">
                Payment:{" "}
                {order.paymentStatus ||
                  (order.status === "pending" ? "pending" : "paid")}
              </Badge>
              <Badge variant="outline" className="capitalize">
                {order.status}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-6 pt-6">
            <div className="grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-slate-500">Seller</p>
                <p className="font-medium text-slate-900">
                  {order.sellerName || "Seller"}{" "}
                  {order.sellerEmail ? `(${order.sellerEmail})` : ""}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Amount</p>
                <p className="text-lg font-bold text-slate-950">
                  ৳{order.amount.toLocaleString("en-BD")}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Order Timeline
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {timelineSteps.map((step, idx) => {
                  const done = currentIndex >= idx && currentIndex !== -1;
                  return (
                    <div
                      key={step}
                      className={`rounded-lg border px-3 py-2 text-xs font-medium capitalize ${
                        done
                          ? "border-teal-200 bg-teal-50 text-teal-800"
                          : "border-slate-200 bg-slate-50 text-slate-400"
                      }`}
                    >
                      {step}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              {order.status === "shipped" && (
                <Button
                  disabled={submitting}
                  onClick={handleMarkDelivered}
                  className="bg-teal-700 text-white hover:bg-teal-800"
                >
                  <CheckCircle2 className="mr-1.5 h-4 w-4" />
                  Mark as Delivered
                </Button>
              )}

              {order.status === "delivered" && !hasReview && (
                <Button
                  className="bg-teal-700 text-white hover:bg-teal-800"
                  nativeButton={false}
                  render={
                    <Link href={`/dashboard/user/reviews?orderId=${order._id}`} />
                  }
                >
                  <Star className="mr-1.5 h-4 w-4" />
                  Leave a Review
                </Button>
              )}

              {(order.paymentStatus === "paid" ||
                ["confirmed", "paid", "shipped", "delivered"].includes(
                  order.status
                )) && (
                <Button variant="outline" onClick={handleDownloadReceipt}>
                  <Download className="mr-1.5 h-4 w-4" />
                  Download Receipt
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function OrderDetailsPage() {
  return (
    <Suspense
      fallback={<Skeleton className="mx-auto h-72 max-w-3xl rounded-xl" />}
    >
      <OrderDetailsContent />
    </Suspense>
  );
}