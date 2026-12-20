"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, X, ExternalLink } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import type { Listing } from "@/lib/types";

interface AdminListing extends Listing {
  status?: "pending" | "approved" | "rejected" | "sold";
}

const statusStyles: Record<string, string> = {
  approved: "bg-teal-50 text-teal-800 border-teal-200",
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  sold: "bg-slate-100 text-slate-700 border-slate-200",
};

export default function AdminListingsPage() {
  const [listings, setListings] = useState<AdminListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadListings() {
      try {
        const res = await apiFetch<{
          listings?: AdminListing[];
          data?: AdminListing[];
        }>("/api/admin/listings", { credentials: "include" });

        if (!cancelled) setListings(res.listings || res.data || []);
      } catch {
        if (!cancelled) setListings([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadListings();
    return () => {
      cancelled = true;
    };
  }, []);

  const moderateListing = async (id: string, status: "approved" | "rejected") => {
    setUpdatingId(id);
    try {
      await apiFetch(`/api/admin/listings/${id}/status`, {
        method: "PATCH",
        credentials: "include",
        body: JSON.stringify({ status }),
      });
      setListings((prev) =>
        prev.map((item) => (item._id === id ? { ...item, status } : item))
      );
    } catch {
      // Optionally trigger a toast error here
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <DashboardShell role="admin">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-950">
            Moderate Listings
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Approve or reject pre-owned item submissions before they appear publicly.
          </p>
        </div>

        <Card className="overflow-hidden border-slate-200 bg-white">
          <CardContent className="p-0">
            {loading ? (
              <div className="space-y-3 p-6">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : listings.length === 0 ? (
              <p className="p-10 text-center text-sm text-slate-500">
                No listings awaiting moderation.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Item</th>
                      <th className="px-4 py-3 font-semibold">Price</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {listings.map((item) => {
                      const status = item.status || "pending";
                      return (
                        <tr key={item._id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3 font-medium text-slate-950">
                            {item.title}
                          </td>
                          <td className="px-4 py-3 text-slate-700">
                            ৳{item.price.toLocaleString("en-BD")}
                          </td>
                          <td className="px-4 py-3">
                            <Badge
                              variant="outline"
                              className={`capitalize ${statusStyles[status] || statusStyles.pending}`}
                            >
                              {status}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex justify-end gap-1.5">
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                nativeButton={false}
                                render={<Link href={`/listings/${item._id}`} />}
                                aria-label="View listing"
                              >
                                <ExternalLink className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                disabled={
                                  updatingId === item._id || status === "approved"
                                }
                                onClick={() => moderateListing(item._id, "approved")}
                                className="bg-teal-700 text-white hover:bg-teal-800"
                              >
                                <Check className="mr-1 h-3.5 w-3.5" />
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={
                                  updatingId === item._id || status === "rejected"
                                }
                                onClick={() => moderateListing(item._id, "rejected")}
                                className="border-red-200 text-red-700 hover:bg-red-50"
                              >
                                <X className="mr-1 h-3.5 w-3.5" />
                                Reject
                              </Button>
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
    </DashboardShell>
  );
}