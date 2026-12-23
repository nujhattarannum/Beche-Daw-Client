"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Package, Search, Star, Trash2, CheckCircle2, XCircle } from "lucide-react";
import { toast } from "react-toastify";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";

interface AdminListing {
  _id: string;
  title: string;
  category?: string;
  price: number;
  status: "pending" | "approved" | "rejected" | "sold";
  isFeatured?: boolean;
  createdAt?: string;
}

export default function AdminListingsPage() {
  const [listings, setListings] = useState<AdminListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"newest" | "price_asc" | "price_desc">("newest");

const loadListings = async () => {
  try {
    const res = await apiFetch<{ listings?: AdminListing[] }>(
      "/api/admin/listings",
      { credentials: "include" }
    );

    setListings(res.listings || []);
  } catch (err) {
    toast.error(
      err instanceof Error ? err.message : "Failed to load listings."
    );
    setListings([]);
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  let ignore = false;

  const fetchListings = async () => {
    try {
      const res = await apiFetch<{ listings?: AdminListing[] }>(
        "/api/admin/listings",
        { credentials: "include" }
      );

      if (!ignore) {
        setListings(res.listings || []);
      }
    } catch (err) {
      if (!ignore) {
        toast.error(
          err instanceof Error ? err.message : "Failed to load listings."
        );
        setListings([]);
      }
    } finally {
      if (!ignore) {
        setLoading(false);
      }
    }
  };

  fetchListings();

  return () => {
    ignore = true;
  };
}, []);

  const handleStatus = async (id: string, status: "approved" | "rejected") => {
    try {
      await apiFetch(`/api/admin/listings/${id}/status`, {
        method: "PATCH",
        credentials: "include",
        body: JSON.stringify({ status }),
      });
      setListings((prev) =>
        prev.map((l) => (l._id === id ? { ...l, status } : l))
      );
      toast.success(`Listing ${status}.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update status.");
    }
  };

  const handleToggleFeatured = async (item: AdminListing) => {
    const next = !item.isFeatured;
    try {
      await apiFetch(`/api/admin/listings/${item._id}/feature`, {
        method: "PATCH",
        credentials: "include",
        body: JSON.stringify({ isFeatured: next }),
      });
      setListings((prev) =>
        prev.map((l) => (l._id === item._id ? { ...l, isFeatured: next } : l))
      );
      toast.success(next ? "Listing featured." : "Listing unfeatured.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update feature flag.");
    }
  };

  const handleRemove = async (id: string) => {
    try {
      await apiFetch(`/api/admin/listings/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      setListings((prev) => prev.filter((l) => l._id !== id));
      toast.success("Listing removed.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to remove listing.");
    }
  };

  const visible = useMemo(() => {
    return listings
      .filter((l) => (statusFilter === "all" ? true : l.status === statusFilter))
      .filter((l) => l.title.toLowerCase().includes(search.trim().toLowerCase()))
      .sort((a, b) => {
        if (sortBy === "price_asc") return a.price - b.price;
        if (sortBy === "price_desc") return b.price - a.price;
        return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
      });
  }, [listings, statusFilter, search, sortBy]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-950">
          Manage Listings
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Search, filter, approve/reject, feature, or remove platform listings.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search listings by title..."
            className="bg-white pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-md border border-slate-200 bg-white px-3 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="sold">Sold</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          className="h-9 rounded-md border border-slate-200 bg-white px-3 text-sm"
        >
          <option value="newest">Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </div>

      <Card className="overflow-hidden border-slate-200 bg-white">
        <CardContent className="p-0">
          {loading ? (
            <div className="space-y-3 p-6">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : visible.length === 0 ? (
            <div className="flex flex-col items-center p-12 text-center">
              <Package className="h-10 w-10 text-slate-400" />
              <p className="mt-3 text-sm font-medium text-slate-700">
                No listings found.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Title</th>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 font-semibold">Price</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {visible.map((item) => (
                    <tr key={item._id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-medium text-slate-950">
                        {item.title}
                      </td>
                      <td className="px-4 py-3 capitalize text-slate-600">
                        {item.category || "—"}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        ৳{item.price.toLocaleString("en-BD")}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <Badge variant="outline" className="capitalize">
                            {item.status}
                          </Badge>
                          {item.isFeatured && (
                            <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">
                              Featured
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-1">
                          {item.status === "pending" && (
                            <>
                              <Button
                                size="icon-sm"
                                variant="ghost"
                                onClick={() => handleStatus(item._id, "approved")}
                                className="text-teal-700"
                                aria-label="Approve listing"
                              >
                                <CheckCircle2 className="h-4 w-4" />
                              </Button>
                              <Button
                                size="icon-sm"
                                variant="ghost"
                                onClick={() => handleStatus(item._id, "rejected")}
                                className="text-amber-700"
                                aria-label="Reject listing"
                              >
                                <XCircle className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            onClick={() => handleToggleFeatured(item)}
                            className={item.isFeatured ? "text-amber-500" : "text-slate-400"}
                            aria-label="Toggle featured"
                          >
                            <Star
                              className={`h-4 w-4 ${item.isFeatured ? "fill-amber-500" : ""}`}
                            />
                          </Button>
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            onClick={() => handleRemove(item._id)}
                            className="text-red-600 hover:bg-red-50"
                            aria-label="Remove listing"
                          >
                            <Trash2 className="h-4 w-4" />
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
  );
}