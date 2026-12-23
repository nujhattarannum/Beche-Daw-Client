"use client";

import { useCallback, useEffect, useState } from "react";
import { Star, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";

interface AdminReview {
  _id: string;
  reviewerName?: string;
  listingTitle?: string;
  rating: number;
  comment: string;
  createdAt?: string;
}

export default function AdminReviewsPage() {
 const [reviews, setReviews] = useState<AdminReview[]>([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
  let cancelled = false;

  apiFetch<{ reviews?: AdminReview[] }>(
    "/api/admin/reviews",
    { credentials: "include" }
  )
    .then((res) => {
      if (!cancelled) {
        setReviews(res.reviews || []);
      }
    })
    .catch((err) => {
      if (!cancelled) {
        toast.error(
          err instanceof Error
            ? err.message
            : "Failed to load reviews."
        );
        setReviews([]);
      }
    })
    .finally(() => {
      if (!cancelled) {
        setLoading(false);
      }
    });

  return () => {
    cancelled = true;
  };
}, []);

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/api/admin/reviews/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      setReviews((prev) => prev.filter((r) => r._id !== id));
      toast.success("Abusive or fraudulent review removed.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete review.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-950">
          Manage Reviews
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Review buyer feedback across the platform and remove abusive or fraudulent entries.
        </p>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : reviews.length === 0 ? (
        <Card className="border-slate-200 bg-white">
          <CardContent className="flex flex-col items-center p-12 text-center">
            <Star className="h-10 w-10 text-slate-400" />
            <p className="mt-3 text-sm font-medium text-slate-700">
              No reviews found.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((review) => (
            <Card key={review._id} className="border-slate-200 bg-white">
              <CardHeader className="flex flex-row items-start justify-between gap-3 pb-2">
                <div className="min-w-0">
                  <CardTitle className="truncate text-base font-semibold text-slate-950">
                    {review.listingTitle || "Marketplace Item"}
                  </CardTitle>
                  <p className="truncate text-xs text-slate-500">
                    By {review.reviewerName || "Buyer"}
                    {review.createdAt
                      ? ` • ${new Date(review.createdAt).toLocaleDateString("en-BD")}`
                      : ""}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => handleDelete(review._id)}
                  aria-label="Remove review"
                  className="text-red-600 hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center gap-0.5 text-amber-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3.5 w-3.5 ${
                        i < review.rating
                          ? "fill-amber-500 text-amber-500"
                          : "text-slate-300"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm text-slate-700">{review.comment}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}