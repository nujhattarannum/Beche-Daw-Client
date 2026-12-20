"use client";

import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import type { SellerStatus } from "@/lib/types";

interface SellerApplication {
  _id: string;
  name: string;
  email: string;
  businessName?: string;
  sellerStatus: SellerStatus;
  createdAt?: string;
}

const badgeStyles: Record<SellerStatus, string> = {
  approved: "bg-teal-50 text-teal-800 border-teal-200",
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
};

export default function AdminSellersPage() {
  const [sellers, setSellers] = useState<SellerApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadSellers() {
      try {
        const res = await apiFetch<{
          sellers?: SellerApplication[];
          data?: SellerApplication[];
        }>("/api/admin/sellers", { credentials: "include" });

        if (!cancelled) setSellers(res.sellers || res.data || []);
      } catch {
        if (!cancelled) setSellers([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadSellers();
    return () => {
      cancelled = true;
    };
  }, []);

  const updateStatus = async (id: string, status: "approved" | "rejected") => {
    setUpdatingId(id);
    try {
      await apiFetch(`/api/admin/sellers/${id}/status`, {
        method: "PATCH",
        credentials: "include",
        body: JSON.stringify({ sellerStatus: status }),
      });
      setSellers((prev) =>
        prev.map((s) => (s._id === id ? { ...s, sellerStatus: status } : s))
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
            Manage Sellers
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Review seller applications before granting listing permissions.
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
            ) : sellers.length === 0 ? (
              <p className="p-10 text-center text-sm text-slate-500">
                No seller applications found.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Seller</th>
                      <th className="px-4 py-3 font-semibold">Email</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {sellers.map((seller) => (
                      <tr key={seller._id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-medium text-slate-950">
                          {seller.businessName || seller.name}
                        </td>
                        <td className="px-4 py-3 text-slate-600">{seller.email}</td>
                        <td className="px-4 py-3">
                          <Badge
                            variant="outline"
                            className={`capitalize ${badgeStyles[seller.sellerStatus]}`}
                          >
                            {seller.sellerStatus}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              size="sm"
                              disabled={
                                updatingId === seller._id ||
                                seller.sellerStatus === "approved"
                              }
                              onClick={() => updateStatus(seller._id, "approved")}
                              className="bg-teal-700 text-white hover:bg-teal-800"
                            >
                              <Check className="mr-1 h-3.5 w-3.5" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={
                                updatingId === seller._id ||
                                seller.sellerStatus === "rejected"
                              }
                              onClick={() => updateStatus(seller._id, "rejected")}
                              className="border-red-200 text-red-700 hover:bg-red-50"
                            >
                              <X className="mr-1 h-3.5 w-3.5" />
                              Reject
                            </Button>
                          </div>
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
    </DashboardShell>
  );
}