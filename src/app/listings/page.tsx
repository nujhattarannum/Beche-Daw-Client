"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { MapPin, PackageSearch, Tag } from "lucide-react";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import type { Listing } from "@/lib/types";

interface Category {
  _id: string;
  name: string;
}

function ListingsContent({ urlCategoryId }: { urlCategoryId: string }) {
  const router = useRouter();

  const [listings, setListings] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [categoryId, setCategoryId] = useState(urlCategoryId);
  const [filters, setFilters] = useState({
    search: "",
    condition: "",
    minPrice: "",
    maxPrice: "",
    location: "",
    sort: "newest",
  });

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

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of categories) {
      if (c._id) map.set(c._id, c.name);
    }
    return map;
  }, [categories]);

  useEffect(() => {
    let cancelled = false;

    const params = new URLSearchParams({
      status: "approved",
      page: String(page),
      limit: "8",
    });

    if (categoryId.trim()) params.set("categoryId", categoryId.trim());
    if (filters.search.trim()) params.set("search", filters.search.trim());
    if (filters.condition) params.set("condition", filters.condition);
    if (filters.minPrice) params.set("minPrice", filters.minPrice);
    if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
    if (filters.location.trim()) params.set("location", filters.location.trim());
    if (filters.sort) params.set("sort", filters.sort);

    async function loadListings() {
      try {
        const res = await apiFetch<{
          listings?: Listing[];
          data?: Listing[];
          totalPages?: number;
        }>(`/api/listings?${params.toString()}`);

        if (cancelled) return;
        setListings(res.listings || res.data || []);
        setTotalPages(res.totalPages || 1);
      } catch {
        if (cancelled) return;
        setListings([]);
        setTotalPages(1);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadListings();

    return () => {
      cancelled = true;
    };
  }, [categoryId, filters, page]);

  const resetFilters = () => {
    setLoading(true);
    setPage(1);
    setCategoryId("");
    setFilters({
      search: "",
      condition: "",
      minPrice: "",
      maxPrice: "",
      location: "",
      sort: "newest",
    });
    router.replace("/listings");
  };

  const activeCategoryName = categoryId
    ? categoryMap.get(categoryId) || "Selected Category"
    : "";

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-950">
              {activeCategoryName
                ? `${activeCategoryName} Listings`
                : "Browse Listings"}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Search verified pre-owned items by price, condition, and location.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={resetFilters}
            className="border-teal-200 bg-white text-teal-700 hover:bg-teal-50"
          >
            Reset Filters
          </Button>
        </div>

        {/* Filter Bar */}
        <div className="mt-6 grid gap-3 rounded-2xl border border-teal-100 bg-teal-50/40 p-4 sm:grid-cols-2 lg:grid-cols-7">
          <Input
            placeholder="Search title or description"
            value={filters.search}
            onChange={(e) => {
              setLoading(true);
              setPage(1);
              setFilters((p) => ({ ...p, search: e.target.value }));
            }}
            className="bg-white focus-visible:ring-teal-700"
          />
          <select
            value={categoryId}
            onChange={(e) => {
              const nextId = e.target.value;
              setLoading(true);
              setPage(1);
              setCategoryId(nextId);
              router.replace(
                nextId
                  ? `/listings?categoryId=${encodeURIComponent(nextId)}`
                  : "/listings"
              );
            }}
            className="h-8 rounded-lg border border-teal-200 bg-white px-2.5 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
          <Input
            placeholder="Location (e.g. Dhaka)"
            value={filters.location}
            onChange={(e) => {
              setLoading(true);
              setPage(1);
              setFilters((p) => ({ ...p, location: e.target.value }));
            }}
            className="bg-white focus-visible:ring-teal-700"
          />
          <Input
            type="number"
            placeholder="Min Price (৳)"
            value={filters.minPrice}
            onChange={(e) => {
              setLoading(true);
              setPage(1);
              setFilters((p) => ({ ...p, minPrice: e.target.value }));
            }}
            className="bg-white focus-visible:ring-teal-700"
          />
          <Input
            type="number"
            placeholder="Max Price (৳)"
            value={filters.maxPrice}
            onChange={(e) => {
              setLoading(true);
              setPage(1);
              setFilters((p) => ({ ...p, maxPrice: e.target.value }));
            }}
            className="bg-white focus-visible:ring-teal-700"
          />
          <select
            value={filters.condition}
            onChange={(e) => {
              setLoading(true);
              setPage(1);
              setFilters((p) => ({ ...p, condition: e.target.value }));
            }}
            className="h-8 rounded-lg border border-teal-200 bg-white px-2.5 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
          >
            <option value="">All Conditions</option>
            <option value="new">New</option>
            <option value="like-new">Like New</option>
            <option value="used">Used</option>
            <option value="refurbished">Refurbished</option>
          </select>
          <select
            value={filters.sort}
            onChange={(e) => {
              setLoading(true);
              setPage(1);
              setFilters((p) => ({ ...p, sort: e.target.value }));
            }}
            className="h-8 rounded-lg border border-teal-200 bg-white px-2.5 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
          >
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="views">Most Popular</option>
          </select>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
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

        {/* Empty State */}
        {!loading && listings.length === 0 && (
          <Card className="mt-8 flex flex-col items-center border border-dashed border-teal-200 bg-white p-12 text-center">
            <PackageSearch className="h-12 w-12 text-teal-600" />
            <h2 className="mt-3 text-lg font-semibold text-slate-950">
              No matching listings found
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Try clearing a filter or searching with different keywords.
            </p>
            <Button
              className="mt-5 bg-teal-700 text-white hover:bg-teal-800"
              onClick={resetFilters}
            >
              Clear Filters
            </Button>
          </Card>
        )}

        {/* Results Grid */}
        {!loading && listings.length > 0 && (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {listings.map((item) => {
             const rawCatId = item.categoryId || "";
             
              const categoryLabel =
                categoryMap.get(rawCatId) || "General";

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
                    <h2 className="mt-1 line-clamp-1 font-bold text-slate-950">
                      {item.title}
                    </h2>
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

        {/* Pagination */}
        <div className="mt-10 flex items-center justify-center gap-3">
          <Button
            variant="outline"
            disabled={page <= 1}
            onClick={() => {
              setLoading(true);
              setPage((p) => p - 1);
            }}
            className="border-teal-200 bg-white text-teal-700 hover:bg-teal-50"
          >
            Previous
          </Button>
          <span className="text-sm font-medium text-slate-600">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            disabled={page >= totalPages}
            onClick={() => {
              setLoading(true);
              setPage((p) => p + 1);
            }}
            className="border-teal-200 bg-white text-teal-700 hover:bg-teal-50"
          >
            Next
          </Button>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function ListingsContentWrapper() {
  const searchParams = useSearchParams();
  const urlCategoryId = searchParams.get("categoryId") || "";
  return <ListingsContent key={urlCategoryId} urlCategoryId={urlCategoryId} />;
}

export default function ListingsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <ListingsContentWrapper />
    </Suspense>
  );
}