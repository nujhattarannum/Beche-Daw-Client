"use client";

import { useCallback, useEffect, useState } from "react";
import { ShieldCheck, CheckCircle2, XCircle, Ban, Eye, X } from "lucide-react";
import { toast } from "react-toastify";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";

interface SellerAccount {
  _id: string;
  name: string;
  email: string;
  businessName?: string;
  sellerStatus: "pending" | "approved" | "rejected";
  isBanned?: boolean;
  createdAt?: string;
}

interface SellerApplication {
  _id: string;
  userId?: string;
  businessName?: string;
  description?: string;
  documentUrl?: string;
  status: "pending" | "approved" | "rejected";
}

interface SellerSummary {
  listings: { _id: string; title: string; price: number; status: string }[];
  sales: { _id: string; amount: number; status: string; createdAt?: string }[];
}

export default function AdminSellersPage() {
  const [sellers, setSellers] = useState<SellerAccount[]>([]);
  const [applications, setApplications] = useState<SellerApplication[]>([]);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [selectedSeller, setSelectedSeller] = useState<SellerAccount | null>(null);
  const [summary, setSummary] = useState<SellerSummary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, aRes] = await Promise.all([
        apiFetch<{ sellers?: SellerAccount[] }>("/api/admin/sellers", {
          credentials: "include",
        }),
        apiFetch<{ applications?: SellerApplication[] }>(
          "/api/admin/seller-applications",
          { credentials: "include" }
        ).catch(() => ({ applications: [] })),
      ]);
      setSellers(sRes.sellers || []);
      setApplications(aRes.applications || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load sellers.");
    } finally {
      setLoading(false);
    }
  }, []);
useEffect(() => {
  let ignore = false;

  const fetchSellers = async () => {
    try {
      const [sRes, aRes] = await Promise.all([
        apiFetch<{ sellers?: SellerAccount[] }>("/api/admin/sellers", {
          credentials: "include",
        }),
        apiFetch<{ applications?: SellerApplication[] }>(
          "/api/admin/seller-applications",
          { credentials: "include" }
        ).catch(() => ({ applications: [] })),
      ]);

      if (!ignore) {
        setSellers(sRes.sellers || []);
        setApplications(aRes.applications || []);
      }
    } catch (err) {
      if (!ignore) {
        toast.error(
          err instanceof Error ? err.message : "Failed to load sellers."
        );
        setSellers([]);
        setApplications([]);
      }
    } finally {
      if (!ignore) {
        setLoading(false);
      }
    }
  };

  fetchSellers();

  return () => {
    ignore = true;
  };
}, []);

  const handleSellerStatus = async (
    sellerId: string,
    sellerStatus: "approved" | "rejected"
  ) => {
    setBusyId(sellerId);
    try {
      await apiFetch(`/api/admin/users/${sellerId}/seller-status`, {
        method: "PATCH",
        credentials: "include",
        body: JSON.stringify({ sellerStatus }),
      });
      toast.success(
        sellerStatus === "approved"
          ? "Seller approved."
          : "Seller application rejected."
      );
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update seller.");
    } finally {
      setBusyId(null);
    }
  };

  const handleSuspendToggle = async (seller: SellerAccount) => {
    const nextBanned = !seller.isBanned;
    setBusyId(seller._id);
    try {
      await apiFetch(`/api/admin/users/${seller._id}/ban`, {
        method: "PATCH",
        credentials: "include",
        body: JSON.stringify({ isBanned: nextBanned }),
      });
      toast.success(
        nextBanned ? `${seller.name} suspended.` : `${seller.name} reinstated.`
      );
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setBusyId(null);
    }
  };

  const handleAppDecision = async (
    app: SellerApplication,
    status: "approved" | "rejected"
  ) => {
    setBusyId(app._id);
    try {
      await apiFetch(`/api/admin/seller-applications/${app._id}`, {
        method: "PATCH",
        credentials: "include",
        body: JSON.stringify({ status, userId: app.userId }),
      });
      toast.success(`Application ${status}.`);
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setBusyId(null);
    }
  };

  const handleViewSummary = async (seller: SellerAccount) => {
    setSelectedSeller(seller);
    setSummaryLoading(true);
    try {
      const res = await apiFetch<SellerSummary>(
        `/api/admin/sellers/${seller._id}/summary`,
        { credentials: "include" }
      );
      setSummary(res);
    } catch {
      setSummary({ listings: [], sales: [] });
      toast.error("Failed to load seller listings and sales.");
    } finally {
      setSummaryLoading(false);
    }
  };

  const visibleSellers = sellers.filter((s) =>
    filter === "all" ? true : s.sellerStatus === filter
  );
  const pendingApps = applications.filter((a) => a.status === "pending");

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-950">
            Manage Sellers
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Filter sellers, review applications, suspend accounts, and inspect activity.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["all", "pending", "approved", "rejected"] as const).map((tab) => (
            <Button
              key={tab}
              size="sm"
              variant={filter === tab ? "default" : "outline"}
              className={
                filter === tab
                  ? "bg-teal-700 capitalize text-white hover:bg-teal-800"
                  : "capitalize"
              }
              onClick={() => setFilter(tab)}
            >
              {tab}
            </Button>
          ))}
        </div>
      </div>

      {pendingApps.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Pending Upgrade Applications ({pendingApps.length})
          </h3>
          {pendingApps.map((app) => (
            <Card key={app._id} className="border-amber-200 bg-amber-50/40">
              <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="text-base font-semibold text-slate-950">
                    {app.businessName || "Seller Application"}
                  </CardTitle>
                  {app.description && (
                    <p className="text-sm text-slate-600">{app.description}</p>
                  )}
                  {app.documentUrl && (
                    <a
                      href={app.documentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-medium text-teal-700 hover:underline"
                    >
                      View NID / Document
                    </a>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    disabled={busyId === app._id}
                    onClick={() => handleAppDecision(app, "approved")}
                    className="bg-teal-700 text-white hover:bg-teal-800"
                  >
                    <CheckCircle2 className="mr-1 h-4 w-4" />
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    disabled={busyId === app._id}
                    onClick={() => handleAppDecision(app, "rejected")}
                  >
                    <XCircle className="mr-1 h-4 w-4" />
                    Reject
                  </Button>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      )}

      <Card className="overflow-hidden border-slate-200 bg-white">
        <CardContent className="p-0">
          {loading ? (
            <div className="space-y-3 p-6">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : visibleSellers.length === 0 ? (
            <div className="flex flex-col items-center p-12 text-center">
              <ShieldCheck className="h-10 w-10 text-slate-400" />
              <p className="mt-3 text-sm font-medium text-slate-700">
                No sellers match this filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Seller</th>
                    <th className="px-4 py-3 font-semibold">Business</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {visibleSellers.map((s) => (
                    <tr key={s._id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-950">{s.name}</p>
                        <p className="text-xs text-slate-500">{s.email}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {s.businessName || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <Badge variant="outline" className="capitalize">
                            {s.sellerStatus}
                          </Badge>
                          {s.isBanned && (
                            <Badge
                              variant="outline"
                              className="border-red-200 bg-red-50 text-red-700"
                            >
                              Suspended
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleViewSummary(s)}
                          >
                            <Eye className="mr-1 h-3.5 w-3.5" />
                            Activity
                          </Button>
                          {s.sellerStatus === "pending" && (
                            <>
                              <Button
                                size="sm"
                                disabled={busyId === s._id}
                                onClick={() => handleSellerStatus(s._id, "approved")}
                                className="bg-teal-700 text-white hover:bg-teal-800"
                              >
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                disabled={busyId === s._id}
                                onClick={() => handleSellerStatus(s._id, "rejected")}
                              >
                                Reject
                              </Button>
                            </>
                          )}
                          {s.sellerStatus === "approved" && (
                            <Button
                              size="sm"
                              variant={s.isBanned ? "outline" : "destructive"}
                              disabled={busyId === s._id}
                              onClick={() => handleSuspendToggle(s)}
                            >
                              <Ban className="mr-1 h-3.5 w-3.5" />
                              {s.isBanned ? "Reinstate" : "Suspend"}
                            </Button>
                          )}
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

      {selectedSeller && (
        <Card className="border-teal-200 bg-white">
          <CardHeader className="flex flex-row items-start justify-between border-b border-slate-100 pb-4">
            <div>
              <CardTitle className="text-base font-bold text-slate-950">
                {selectedSeller.name} — Listings &amp; Sales
              </CardTitle>
              <p className="text-xs text-slate-500">{selectedSeller.email}</p>
            </div>
            <Button variant="ghost" size="icon-sm" onClick={() => setSelectedSeller(null)}>
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="grid gap-6 pt-4 md:grid-cols-2">
            {summaryLoading ? (
              <Skeleton className="h-24 w-full md:col-span-2" />
            ) : (
              <>
                <div>
                  <h4 className="mb-2 text-xs font-semibold uppercase text-slate-500">
                    Listings ({summary?.listings.length ?? 0})
                  </h4>
                  {(summary?.listings || []).length === 0 ? (
                    <p className="text-sm text-slate-500">No listings yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-100 text-sm">
                      {summary!.listings.map((l) => (
                        <div key={l._id} className="flex justify-between py-2">
                          <span className="truncate font-medium">{l.title}</span>
                          <span className="text-slate-600">
                            ৳{l.price.toLocaleString("en-BD")} ({l.status})
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <h4 className="mb-2 text-xs font-semibold uppercase text-slate-500">
                    Sales ({summary?.sales.length ?? 0})
                  </h4>
                  {(summary?.sales || []).length === 0 ? (
                    <p className="text-sm text-slate-500">No sales yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-100 text-sm">
                      {summary!.sales.map((o) => (
                        <div key={o._id} className="flex justify-between py-2">
                          <span className="font-mono text-xs text-slate-600">
                            #{o._id.slice(-6)}
                          </span>
                          <span className="text-slate-700">
                            ৳{o.amount.toLocaleString("en-BD")} ({o.status})
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}