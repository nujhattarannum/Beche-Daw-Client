"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin, PackageSearch, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import type { Listing } from "@/lib/types";

export default function FeaturedListings() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ listings?: Listing[]; data?: Listing[] }>(
      "/api/listings?isFeatured=true&status=approved&limit=8"
    )
      .then((res) => setListings(res.listings || res.data || []))
      .catch(() => setListings([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="bg-slate-50 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Featured Listings
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Approved pre-owned items from verified local sellers.
            </p>
          </div>
          <Button
            variant="link"
            className="px-0 text-teal-700"
            nativeButton={false}
            render={<Link href="/listings" />}
          >
            View All Listings
            <ArrowRight className="ml-1 h-4 w-4" />
          </Button>
        </div>

        {loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="overflow-hidden border-slate-200">
                <Skeleton className="h-48 w-full rounded-none" />
                <CardContent className="space-y-2.5 p-4">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-6 w-1/3" />
                </CardContent>
                <CardFooter className="p-4 pt-0">
                  <Skeleton className="h-9 w-full" />
                </CardFooter>
              </Card>
            ))}
          </div>
        )}

        {!loading && listings.length === 0 && (
          <Card className="flex flex-col items-center border-dashed p-12 text-center">
            <PackageSearch className="h-11 w-11 text-slate-400" />
            <h3 className="mt-3 text-lg font-semibold text-slate-900">
              No featured listings yet
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Check back soon or explore all verified items in the catalog.
            </p>
            <Button
              className="mt-5 bg-teal-700 hover:bg-teal-800"
              nativeButton={false}
              render={<Link href="/listings" />}
            >
              Browse All Listings
            </Button>
          </Card>
        )}

        {!loading && listings.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {listings.map((item) => {
              const categoryLabel =
                typeof item.category === "object" ? item.category?.name : item.category;

              return (
                <Card
                  key={item._id}
                  className="flex h-full flex-col overflow-hidden border-slate-200 transition-all hover:-translate-y-0.5 hover:border-teal-400"
                >
                  <div className="relative h-48 w-full bg-slate-100">
                    <img
                      src={item.images?.[0] || "/placeholder.png"}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                    <Badge className="absolute left-3 top-3 bg-slate-950/85 text-white capitalize">
                      {item.condition.replace("-", " ")}
                    </Badge>
                  </div>
                  <CardContent className="flex flex-1 flex-col p-4">
                    <div className="flex items-center gap-1 text-xs font-medium text-teal-700">
                      <Tag className="h-3.5 w-3.5" />
                      <span className="truncate">{categoryLabel || "General"}</span>
                    </div>
                    <h3 className="mt-1 line-clamp-1 font-bold text-slate-950">
                      {item.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                      {item.description}
                    </p>
                    <div className="mt-auto pt-3">
                      <p className="text-lg font-extrabold text-slate-950">
                        ৳{item.price.toLocaleString("en-BD")}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{item.location}</span>
                      </p>
                    </div>
                  </CardContent>
                  <CardFooter className="p-4 pt-0">
                    <Button
                      className="w-full bg-slate-950 hover:bg-teal-700"
                      nativeButton={false}
                      render={<Link href={`/listings/${item._id}`} />}
                    >
                      View Details
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}