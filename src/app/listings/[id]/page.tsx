"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  MapPin,
  ShieldCheck,
  ShoppingCart,
  Tag,
} from "lucide-react";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import type { Listing } from "@/lib/types";

interface ListingDetail extends Listing {
  seller?: {
    name?: string;
    businessName?: string;
    profileImage?: string;
  };
}

export default function ListingDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [listing, setListing] = useState<ListingDetail | null>(null);
  const [activeImage, setActiveImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    apiFetch<{ listing?: ListingDetail; data?: ListingDetail }>(`/api/listings/${id}`)
      .then((res) => setListing(res.listing || res.data || null))
      .catch((err) => setError(err instanceof Error ? err.message : "Listing not found"))
      .finally(() => setLoading(false));
  }, [id]);

  const categoryLabel =
    typeof listing?.category === "object" ? listing.category?.name : listing?.category;

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <Button
          variant="ghost"
          className="mb-6 -ml-2 text-slate-600"
          nativeButton={false}
          render={<Link href="/listings" />}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Listings
        </Button>

        {loading && (
          <div className="grid gap-8 lg:grid-cols-2">
            <Skeleton className="h-96 w-full rounded-2xl" />
            <div className="space-y-4">
              <Skeleton className="h-6 w-1/4" />
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-8 w-1/3" />
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-11 w-full" />
            </div>
          </div>
        )}

        {!loading && (error || !listing) && (
          <Card className="p-12 text-center">
            <h1 className="text-xl font-bold text-slate-950">Listing Not Found</h1>
            <p className="mt-2 text-sm text-slate-600">
              {error || "This listing may have been sold or removed."}
            </p>
            <Button
              className="mt-5 bg-teal-700 hover:bg-teal-800"
              nativeButton={false}
              render={<Link href="/listings" />}
            >
              Browse Other Listings
            </Button>
          </Card>
        )}

        {!loading && listing && (
          <div className="grid gap-10 lg:grid-cols-2">
            {/* Image Gallery */}
            <div className="space-y-3">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                <img
                  src={listing.images?.[activeImage] || "/placeholder.png"}
                  alt={listing.title}
                  className="h-80 w-full object-cover sm:h-96"
                />
              </div>
              {listing.images?.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {listing.images.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImage(idx)}
                      className={`h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${
                        idx === activeImage ? "border-teal-700" : "border-slate-200"
                      }`}
                    >
                      <img src={img} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Details */}
            <div className="flex flex-col">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="bg-teal-50 text-teal-800 border-teal-200" variant="outline">
                  <Tag className="mr-1 h-3.5 w-3.5" />
                  {categoryLabel || "General"}
                </Badge>
                <Badge className="bg-slate-950 text-white capitalize">
                  {listing.condition.replace("-", " ")}
                </Badge>
              </div>

              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950">
                {listing.title}
              </h1>

              <p className="mt-3 text-3xl font-extrabold text-teal-700">
                ৳{listing.price.toLocaleString("en-BD")}
              </p>

              <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-600">
                <MapPin className="h-4 w-4 text-teal-700" />
                {listing.location}
              </p>

              <div className="mt-6 border-t border-slate-200 pt-5">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                  Description
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {listing.description}
                </p>
              </div>

              {/* Seller Card */}
              <Card className="mt-6 border-slate-200 bg-slate-50">
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-700 text-sm font-bold text-white">
                      {(listing.seller?.businessName || listing.seller?.name || "S")
                        .slice(0, 1)
                        .toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-950">
                        {listing.seller?.businessName ||
                          listing.seller?.name ||
                          "Verified Seller"}
                      </p>
                      <p className="flex items-center gap-1 text-xs text-teal-700">
                        <BadgeCheck className="h-3.5 w-3.5" />
                        Admin Approved Seller
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Button
                  size="lg"
                  className="flex-1 bg-teal-700 text-white hover:bg-teal-800"
                  nativeButton={false}
                  render={<Link href={`/checkout/${listing._id}`} />}
                >
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  Buy Now
                </Button>
              </div>

              <p className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
                <ShieldCheck className="h-4 w-4 text-teal-700" />
                Protected by backend-verified payment via Stripe / SSLCommerz.
              </p>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}