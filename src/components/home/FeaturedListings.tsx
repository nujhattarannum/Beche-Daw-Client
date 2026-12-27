"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin, PackageSearch, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import type { Listing } from "@/lib/types";

interface Category {
  _id: string;
  name: string;
}

export default function FeaturedListings() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        const res = await apiFetch<{
          categories?: Category[];
          data?: Category[];
        }>("/api/categories", { credentials: "include" });
        if (!cancelled) {
          setCategories(res.categories || res.data || []);
        }
      } catch {
        if (!cancelled) setCategories([]);
      }
    }

    loadCategories();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    apiFetch<{ listings?: Listing[]; data?: Listing[] }>(
      "/api/listings?isFeatured=true&status=approved&limit=8"
    )
      .then((res) => {
        if (!cancelled) setListings(res.listings || res.data || []);
      })
      .catch(() => {
        if (!cancelled) setListings([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of categories) {
      if (c._id) map.set(c._id, c.name);
    }
    return map;
  }, [categories]);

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
              <Card
                key={i}
                className="overflow-hidden border border-teal-200 bg-white"
              >
                <Skeleton className="h-44 w-full rounded-none" />
                <CardContent className="space-y-2 p-4">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-6 w-1/3" />
                  <Skeleton className="h-3 w-1/2" />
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
              const rawCatId = item.categoryId || "";
              const categoryLabel = categoryMap.get(rawCatId) || "General";

              return (
                <Card
                  key={item._id}
                  className="flex h-full flex-col gap-0 overflow-hidden rounded-2xl border border-teal-200 bg-white py-0 shadow-sm transition-all hover:-translate-y-1 hover:border-teal-500 hover:shadow-md"
                >
                  <div className="relative h-44 w-full bg-teal-50">
                    <img
                      src={item.images?.[0] || "/placeholder.png"}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                    <Badge className="absolute left-3 top-3 border border-teal-600 bg-teal-700 text-white capitalize">
                      {item.condition.replace("-", " ")}
                    </Badge>
                  </div>

                  <CardContent className="flex flex-1 flex-col p-4">
                    <div className="flex items-center gap-1 text-xs font-medium text-teal-700">
                      <Tag className="h-3.5 w-3.5" />
                      <span className="truncate">{categoryLabel}</span>
                    </div>
                    <h3 className="mt-1 line-clamp-1 font-bold text-slate-950">
                      {item.title}
                    </h3>
                    <div className="mt-auto pt-3">
                      <p className="text-lg font-extrabold text-teal-700">
                        ৳{item.price.toLocaleString("en-BD")}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{item.location}</span>
                      </p>
                    </div>
                  </CardContent>

                  <CardFooter className="border-t border-teal-100 p-4">
                    <Button
                      className="w-full bg-teal-700 text-white hover:bg-teal-800"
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