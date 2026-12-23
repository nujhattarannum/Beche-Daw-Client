"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { XCircle, RotateCcw, ShoppingBag } from "lucide-react";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

function CancelContent() {
  const searchParams = useSearchParams();
  const listingId = searchParams.get("listingId");
  const orderId = searchParams.get("orderId");

  return (
    <Card className="mx-auto w-full max-w-lg border-slate-200 bg-white shadow-sm">
      <CardHeader className="text-center">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-600">
          <XCircle className="h-8 w-8" />
        </div>
        <CardTitle className="text-2xl font-bold text-slate-950">
          Payment Cancelled
        </CardTitle>
        <p className="mt-1 text-sm text-slate-600">
          No charge was made. You can retry checkout anytime while the listing is still available.
        </p>
      </CardHeader>

      <CardContent className="space-y-5">
        {orderId && (
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 flex justify-between">
            <span>Pending Order ID</span>
            <span className="font-mono text-slate-900">{orderId}</span>
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            className="flex-1 bg-teal-700 text-white hover:bg-teal-800"
            nativeButton={false}
            render={
              <Link href={listingId ? `/checkout/${listingId}` : "/listings"} />
            }
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            {listingId ? "Try Payment Again" : "Back to Listings"}
          </Button>
          <Button
            variant="outline"
            className="flex-1"
            nativeButton={false}
            render={
              <Link
                href={
                  orderId
                    ? `/dashboard/user/orders/${orderId}?payment=cancelled`
                    : "/dashboard/user/orders"
                }
              />
            }
          >
            <ShoppingBag className="mr-2 h-4 w-4" />
            My Orders
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function CheckoutCancelPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <Suspense
          fallback={
            <Card className="w-full max-w-lg p-8 text-center text-sm text-slate-600">
              Loading...
            </Card>
          }
        >
          <CancelContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}