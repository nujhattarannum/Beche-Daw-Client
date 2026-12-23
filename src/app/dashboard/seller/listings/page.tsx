
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PlusCircle, Trash2, ExternalLink, Pencil } from "lucide-react";
import { toast } from "react-toastify";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import { apiFetch } from "@/lib/api";
import type { Listing } from "@/lib/types";

interface SellerListing extends Listing {
  status?: "pending" | "approved" | "rejected" | "sold";
  views?: number;
  createdAt?: string;
}

const statusStyles: Record<string, string> = {
  approved: "bg-teal-50 text-teal-800 border-teal-200",
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  sold: "bg-slate-100 text-slate-700 border-slate-200",
};

export default function SellerListingsPage() {
  const [listings, setListings] = useState<SellerListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Store the listing selected for deletion
  const [selectedListing, setSelectedListing] =
    useState<SellerListing | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadListings() {
      try {
        const res = await apiFetch<{
          listings?: SellerListing[];
          data?: SellerListing[];
        }>("/api/listings/mine", {
          credentials: "include",
        });

        if (cancelled) return;

        setListings(res.listings || res.data || []);
      } catch {
        if (!cancelled) {
          setListings([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadListings();

    return () => {
      cancelled = true;
    };
  }, []);

  // Delete listing after confirmation
  const handleDelete = async () => {
    if (!selectedListing) return;

    const item = selectedListing;

    setDeletingId(item._id);

    try {
      await apiFetch(`/api/listings/${item._id}`, {
        method: "DELETE",
        credentials: "include",
      });

      setListings((prev) =>
        prev.filter((listing) => listing._id !== item._id)
      );

      toast.success("Listing deleted.");

      setSelectedListing(null);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to delete listing."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-950">
            My Listings
          </h2>

          <p className="mt-1 text-sm text-slate-600">
            Track approval status, views, and manage your pre-owned items.
          </p>
        </div>

        <Button
          className="bg-teal-700 text-white hover:bg-teal-800"
          nativeButton={false}
          render={<Link href="/dashboard/seller/listings/create" />}
        >
          <PlusCircle className="mr-2 h-4 w-4" />
          New Listing
        </Button>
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
            <div className="p-12 text-center">
              <p className="text-sm text-slate-500">
                You have not created any listings yet.
              </p>

              <Button
                className="mt-4 bg-teal-700 text-white hover:bg-teal-800"
                nativeButton={false}
                render={<Link href="/dashboard/seller/listings/create" />}
              >
                Create Your First Listing
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Title</th>
                    <th className="px-4 py-3 font-semibold">Price</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Views</th>
                    <th className="px-4 py-3 font-semibold">Created</th>
                    <th className="px-4 py-3 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200">
                  {listings.map((item) => {
                    const status = item.status || "pending";

                    return (
                      <tr
                        key={item._id}
                        className="hover:bg-slate-50/70"
                      >
                        <td className="px-4 py-3 font-medium text-slate-950">
                          {item.title}
                        </td>

                        <td className="px-4 py-3 text-slate-700">
                          ৳{item.price.toLocaleString("en-BD")}
                        </td>

                        <td className="px-4 py-3">
                          <Badge
                            variant="outline"
                            className={`capitalize ${
                              statusStyles[status] ||
                              statusStyles.pending
                            }`}
                          >
                            {status}
                          </Badge>
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          {item.views ?? 0}
                        </td>

                        <td className="px-4 py-3 text-slate-500">
                          {item.createdAt
                            ? new Date(
                                item.createdAt
                              ).toLocaleDateString("en-BD")
                            : "—"}
                        </td>

                        <td className="px-4 py-3 text-right">
                          <div className="flex justify-end gap-1.5">
                            {/* View listing */}
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              nativeButton={false}
                              render={
                                <Link href={`/listings/${item._id}`} />
                              }
                              aria-label="View listing"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Button>

                            {/* Edit listing */}
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              nativeButton={false}
                              render={
                                <Link
                                  href={`/dashboard/seller/listings/${item._id}/edit`}
                                />
                              }
                              aria-label="Edit listing"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>

                            {/* Open delete confirmation */}
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              disabled={deletingId === item._id}
                              className="text-red-600 hover:bg-red-50 hover:text-red-700"
                              onClick={() =>
                                setSelectedListing(item)
                              }
                              aria-label="Delete listing"
                            >
                              <Trash2 className="h-4 w-4" />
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

      {/* Delete confirmation dialog */}
      <AlertDialog
        open={selectedListing !== null}
        onOpenChange={(open) => {
          if (!open && deletingId === null) {
            setSelectedListing(null);
          }
        }}
      >
        <AlertDialogContent className="border border-slate-200 bg-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-lg font-semibold text-slate-950">
              Delete this listing?
            </AlertDialogTitle>

           <AlertDialogDescription className="text-sm leading-6 text-slate-600">
  Are you sure you want to delete{" "}
  <span className="font-semibold text-slate-900">
    &quot;{selectedListing?.title}&quot;
  </span>
  ? This action cannot be undone. Existing order records will
  remain preserved.
</AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={deletingId !== null}
              className="border-slate-200"
            >
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              disabled={deletingId !== null}
              onClick={(e) => {
                e.preventDefault();
                void handleDelete();
              }}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {deletingId ? "Deleting..." : "Delete Listing"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
