"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Lock, CreditCard } from "lucide-react";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import type { Listing } from "@/lib/types";

export default function CheckoutPage() {
  const { id } = useParams<{ id: string }>();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [gateway, setGateway] = useState<"stripe" | "sslcommerz">("stripe");
  const [shipping, setShipping] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: "",
  });

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    async function loadListing() {
      try {
        const res = await apiFetch<{ listing?: Listing; data?: Listing }>(
          `/api/listings/${id}`
        );
        if (!cancelled) setListing(res.listing || res.data || null);
      } catch {
        if (!cancelled) setListing(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadListing();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shipping.fullName.trim() || !shipping.phone.trim() || !shipping.address.trim()) {
      setError("Please fill in your name, phone, and shipping address.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const res = await apiFetch<{ url?: string; paymentUrl?: string }>(
        "/api/orders/checkout",
        {
          method: "POST",
          credentials: "include",
          body: JSON.stringify({
            listingId: id,
            gateway,
            shippingAddress: shipping,
          }),
        }
      );
      const redirectUrl = res.url || res.paymentUrl;
      if (redirectUrl) window.location.href = redirectUrl;
      else setError("Payment session could not be created.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <Button
          variant="ghost"
          className="mb-6 -ml-2 text-slate-600"
          nativeButton={false}
          render={<Link href={`/listings/${id}`} />}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Listing
        </Button>

        {loading ? (
          <Skeleton className="h-80 w-full rounded-2xl" />
        ) : !listing ? (
          <Card className="p-10 text-center">
            <h1 className="text-xl font-bold text-slate-950">Item Unavailable</h1>
            <p className="mt-2 text-sm text-slate-600">
              This listing could not be loaded for checkout.
            </p>
          </Card>
        ) : (
          <form onSubmit={handleCheckout} className="grid gap-8 lg:grid-cols-3">
            {/* Shipping & Payment */}
            <div className="space-y-6 lg:col-span-2">
              <Card className="border-slate-200 bg-white">
                <CardHeader>
                  <CardTitle className="text-lg font-bold text-slate-950">
                    Shipping Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {error && (
                    <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                      {error}
                    </div>
                  )}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      placeholder="Full Name *"
                      value={shipping.fullName}
                      onChange={(e) => setShipping((p) => ({ ...p, fullName: e.target.value }))}
                    />
                    <Input
                      placeholder="Phone Number *"
                      value={shipping.phone}
                      onChange={(e) => setShipping((p) => ({ ...p, phone: e.target.value }))}
                    />
                  </div>
                  <Input
                    placeholder="Street Address *"
                    value={shipping.address}
                    onChange={(e) => setShipping((p) => ({ ...p, address: e.target.value }))}
                  />
                  <Input
                    placeholder="City (e.g. Chattogram)"
                    value={shipping.city}
                    onChange={(e) => setShipping((p) => ({ ...p, city: e.target.value }))}
                  />
                </CardContent>
              </Card>

              <Card className="border-slate-200 bg-white">
                <CardHeader>
                  <CardTitle className="text-lg font-bold text-slate-950">
                    Payment Method
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2">
                  {(["stripe", "sslcommerz"] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setGateway(method)}
                      className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
                        gateway === method
                          ? "border-teal-700 bg-teal-50 text-teal-900"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <CreditCard className="h-5 w-5 shrink-0" />
                      <div>
                        <p className="text-sm font-bold uppercase">{method}</p>
                        <p className="text-xs text-slate-500">
                          {method === "stripe" ? "Card Checkout" : "Local BD Gateway"}
                        </p>
                      </div>
                    </button>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* Order Summary */}
            <Card className="h-fit border-slate-200 bg-white">
              <CardHeader>
                <CardTitle className="text-lg font-bold text-slate-950">
                  Order Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <img
                    src={listing.images?.[0] || "/placeholder.png"}
                    alt={listing.title}
                    className="h-16 w-16 rounded-lg object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-950">
                      {listing.title}
                    </p>
                    <p className="text-xs text-slate-500 capitalize">
                      {listing.condition.replace("-", " ")}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 border-t border-slate-200 pt-4 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>Item Price</span>
                    <span>৳{listing.price.toLocaleString("en-BD")}</span>
                  </div>
                  <div className="flex justify-between font-bold text-slate-950">
                    <span>Total</span>
                    <span>৳{listing.price.toLocaleString("en-BD")}</span>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-teal-700 text-white hover:bg-teal-800"
                >
                  <Lock className="mr-2 h-4 w-4" />
                  {submitting ? "Redirecting..." : "Proceed to Payment"}
                </Button>
              </CardContent>
            </Card>
          </form>
        )}
      </main>

      <Footer />
    </div>
  );
}