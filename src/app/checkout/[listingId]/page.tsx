"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { toast } from "react-toastify";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";

export default function CheckoutPage() {
  const params = useParams<{ listingId: string }>();
  const listingId = params?.listingId;

  const [shippingAddress, setShippingAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!listingId) return;

    setLoading(true);
    try {
      const res = await apiFetch<{ checkoutUrl?: string }>("/api/payments/checkout", {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ listingId, shippingAddress, phone }),
      });

      if (!res.checkoutUrl) {
        throw new Error("Missing Stripe checkout URL.");
      }
      window.location.href = res.checkoutUrl;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Checkout failed.");
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl py-10">
      <Card className="border-slate-200 bg-white">
        <CardHeader>
          <CardTitle className="text-xl font-bold">Confirm Shipping Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCheckout} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">Phone Number *</label>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 17XXXXXXXX"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">Shipping Address *</label>
              <textarea
                rows={3}
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="House, road, area, city..."
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                required
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-teal-700 text-white hover:bg-teal-800"
            >
              {loading ? "Redirecting to Stripe..." : "Proceed to Payment"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}