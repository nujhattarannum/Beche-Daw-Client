"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag, Wallet, Heart, Star, ExternalLink } from "lucide-react";
import { toast } from "react-toastify";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";

interface OrderItem {
  _id: string;
  listingTitle?: string;
  listing?: { title?: string };
  amount: number;
  status: string;
  createdAt?: string;
}

interface ReviewItem {
  _id: string;
  listingTitle?: string;
  rating: number;
  comment: string;
  createdAt?: string;
}

export default function UserOverviewPage() {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalSpent: 0,
    wishlistCount: 0,
  });
  const [recentOrders, setRecentOrders] = useState<OrderItem[]>([]);
  const [recentReviews, setRecentReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await apiFetch<{
          stats?: { totalOrders: number; totalSpent: number; wishlistCount: number };
          recentOrders?: OrderItem[];
          recentReviews?: ReviewItem[];
        }>("/api/user/overview", { credentials: "include" });

        if (!active) return;
        setStats({
          totalOrders: res.stats?.totalOrders ?? 0,
          totalSpent: res.stats?.totalSpent ?? 0,
          wishlistCount: res.stats?.wishlistCount ?? 0,
        });
        setRecentOrders(res.recentOrders || []);
        setRecentReviews(res.recentReviews || []);
      } catch (err) {
        if (active) {
          toast.error(err instanceof Error ? err.message : "Failed to load overview.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const cards = [
    { label: "Total Orders Placed", value: stats.totalOrders, icon: ShoppingBag },
    {
      label: "Total Amount Spent",
      value: `৳${stats.totalSpent.toLocaleString("en-BD")}`,
      icon: Wallet,
    },
    { label: "Wishlist Count", value: stats.wishlistCount, icon: Heart },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-950">
          My Dashboard
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Track your purchases, saved items, and submitted reviews.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map(({ label, value, icon: Icon }) => (
          <Card key={label} className="border-slate-200 bg-white">
            <CardContent className="flex items-center justify-between p-6">
              <div>
                <p className="text-sm font-medium text-slate-500">{label}</p>
                {loading ? (
                  <Skeleton className="mt-2 h-8 w-20" />
                ) : (
                  <p className="mt-1 text-2xl font-extrabold text-slate-950">
                    {value}
                  </p>
                )}
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <Icon className="h-5 w-5" />
              </span>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-slate-200 bg-white">
          <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100">
            <CardTitle className="text-base font-semibold">Recent Orders</CardTitle>
            <Button
              size="sm"
              variant="outline"
              nativeButton={false}
              render={<Link href="/dashboard/user/orders" />}
            >
              All Orders <ExternalLink className="ml-1 h-3.5 w-3.5" />
            </Button>
          </CardHeader>
          <CardContent className="divide-y divide-slate-100 pt-2">
            {loading ? (
              <Skeleton className="h-24 w-full" />
            ) : recentOrders.length === 0 ? (
              <p className="py-6 text-sm text-slate-500">No orders placed yet.</p>
            ) : (
              recentOrders.map((o) => (
                <div
                  key={o._id}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <Link
                    href={`/dashboard/user/orders/${o._id}`}
                    className="font-medium text-slate-900 hover:text-teal-700"
                  >
                    {o.listing?.title || o.listingTitle || `Order #${o._id.slice(-6)}`}
                  </Link>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-700">
                      ৳{(o.amount || 0).toLocaleString("en-BD")}
                    </span>
                    <Badge variant="outline" className="capitalize">
                      {o.status}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white">
          <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100">
            <CardTitle className="text-base font-semibold">Recent Reviews</CardTitle>
            <Button
              size="sm"
              variant="outline"
              nativeButton={false}
              render={<Link href="/dashboard/user/reviews" />}
            >
              All Reviews <ExternalLink className="ml-1 h-3.5 w-3.5" />
            </Button>
          </CardHeader>
          <CardContent className="divide-y divide-slate-100 pt-2">
            {loading ? (
              <Skeleton className="h-24 w-full" />
            ) : recentReviews.length === 0 ? (
              <p className="py-6 text-sm text-slate-500">No reviews submitted yet.</p>
            ) : (
              recentReviews.map((r) => (
                <div key={r._id} className="space-y-1 py-3 text-sm">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-slate-900">
                      {r.listingTitle || "Marketplace Item"}
                    </p>
                    <span className="flex items-center gap-1 text-xs text-amber-600">
                      <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                      {r.rating}/5
                    </span>
                  </div>
                  <p className="line-clamp-2 text-xs text-slate-600">{r.comment}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}