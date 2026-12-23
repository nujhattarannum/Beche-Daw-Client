"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Star } from "lucide-react";
import { toast } from "react-toastify";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";

interface ReviewRecord {
  _id: string;
  orderId: string;
  listingTitle?: string;
  rating: number;
  comment: string;
  createdAt?: string;
}

interface EligibleOrder {
  _id: string;
  listingTitle?: string;
  listing?: { title?: string };
}

export default function UserReviewsPage() {
  const searchParams = useSearchParams();
  const initialOrderId = searchParams?.get("orderId") || "";

  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [reviewableOrders, setReviewableOrders] = useState<EligibleOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const [orderId, setOrderId] = useState(initialOrderId);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{
        reviews?: ReviewRecord[];
        reviewableOrders?: EligibleOrder[];
      }>("/api/user/reviews", { credentials: "include" });
      setReviews(res.reviews || []);
      const eligible = res.reviewableOrders || [];
      setReviewableOrders(eligible);
      if (!orderId && eligible[0]) {
        setOrderId(eligible[0]._id);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load reviews.");
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadReviews(), 0);
    return () => window.clearTimeout(timer);
  }, [loadReviews]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId || !comment.trim()) {
      toast.error("Please select a delivered order and write a review.");
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch("/api/user/reviews", {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ orderId, rating, comment: comment.trim() }),
      });
      toast.success("Review submitted!");
      setComment("");
      setOrderId("");
      await loadReviews();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit review.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-950">
          My Reviews
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Leave feedback for delivered orders. Duplicate reviews per order are blocked.
        </p>
      </div>

      <Card className="border-slate-200 bg-white">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Write a Review</CardTitle>
        </CardHeader>
        <CardContent>
          {reviewableOrders.length === 0 ? (
            <p className="text-sm text-slate-500">
              No unreviewed delivered orders available right now.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">
                    Delivered Order
                  </label>
                  <select
                    value={orderId}
                    onChange={(e) => setOrderId(e.target.value)}
                    className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                  >
                    {reviewableOrders.map((o) => (
                      <option key={o._id} value={o._id}>
                        {o.listing?.title || o.listingTitle || `Order #${o._id.slice(-6)}`}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">
                    Rating (1–5)
                  </label>
                  <select
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} Stars
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience with the item and seller..."
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
              />
              <Button
                type="submit"
                disabled={submitting}
                className="bg-teal-700 text-white hover:bg-teal-800"
              >
                {submitting ? "Submitting..." : "Submit Review"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>

      {loading ? (
        <Skeleton className="h-32 w-full" />
      ) : reviews.length === 0 ? (
        <Card className="border-slate-200 bg-white">
          <CardContent className="p-8 text-center text-sm text-slate-500">
            You haven&apos;t submitted any reviews yet.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((r) => (
            <Card key={r._id} className="border-slate-200 bg-white">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold">
                  {r.listingTitle || "Marketplace Item"}
                </CardTitle>
                <div className="flex items-center gap-1 text-amber-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3.5 w-3.5 ${
                        i < r.rating ? "fill-amber-500" : "text-slate-300"
                      }`}
                    />
                  ))}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-700">{r.comment}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}