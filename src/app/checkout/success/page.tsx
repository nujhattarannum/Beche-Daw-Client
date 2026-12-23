"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, ArrowRight, Package } from "lucide-react";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";

interface PaymentRecord {
  transactionId?: string;
  orderId?: string;
  orderIdString?: string;
  amount?: number;
  currency?: string;
  status?: string;
  stripeSessionId?: string;
}

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const orderIdFromQuery = searchParams.get("orderId");

  const [payment, setPayment] = useState<PaymentRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadPayment() {
      try {
        const res = await apiFetch<{ payments?: PaymentRecord[] }>("/api/payments/history", {
          credentials: "include",
        });
        if (!active) return;

        const match = res.payments?.find(
          (p) =>
            (sessionId && p.stripeSessionId === sessionId) ||
            (orderIdFromQuery &&
              (p.orderIdString === orderIdFromQuery || p.orderId === orderIdFromQuery))
        );
        setPayment(match ?? null);
      } catch {
        // Webhook or callback may still be settling; keep optimistic confirmation UI
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPayment();
    return () => {
      active = false;
    };
  }, [sessionId, orderIdFromQuery]);

  const resolvedOrderId = payment?.orderIdString || payment?.orderId || orderIdFromQuery;

  return (
    <Card className="mx-auto w-full max-w-lg border-slate-200 bg-white shadow-sm">
      <CardHeader className="text-center">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-teal-50 text-teal-700">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <CardTitle className="text-2xl font-bold text-slate-950">
          Payment Successful
        </CardTitle>
        <p className="mt-1 text-sm text-slate-600">
          Your Stripe payment has been received and your order is being processed.
        </p>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm space-y-2">
          <div className="flex justify-between gap-4">
            <span className="text-slate-500">Status</span>
            <span className="font-semibold capitalize text-teal-700">
              {loading ? "Checking..." : payment?.status || "Paid / Confirming"}
            </span>
          </div>
          {payment?.transactionId && (
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Transaction ID</span>
              <span className="font-mono text-xs text-slate-900">{payment.transactionId}</span>
            </div>
          )}
          {typeof payment?.amount === "number" && (
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Amount</span>
              <span className="font-semibold text-slate-900">
                ৳{payment.amount.toLocaleString("en-BD")} {payment.currency || "BDT"}
              </span>
            </div>
          )}
          {sessionId && (
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Session</span>
              <span className="truncate font-mono text-xs text-slate-700 max-w-[220px]">
                {sessionId}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            className="flex-1 bg-teal-700 text-white hover:bg-teal-800"
            nativeButton={false}
            render={
              <Link
                href={
                  resolvedOrderId
                    ? `/dashboard/user/orders/${resolvedOrderId}?payment=success`
                    : "/dashboard/user/orders"
                }
              />
            }
          >
            <Package className="mr-2 h-4 w-4" />
            View Order
          </Button>
          <Button
            variant="outline"
            className="flex-1"
            nativeButton={false}
            render={<Link href="/listings" />}
          >
            Continue Browsing
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <Suspense
          fallback={
            <Card className="w-full max-w-lg p-8 text-center text-sm text-slate-600">
              Confirming payment details...
            </Card>
          }
        >
          <SuccessContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}