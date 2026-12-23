"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Cpu,
  Home,
  Search,
  Shirt,
  Smartphone,
  Sparkles,
  Tags,
  Wrench,
} from "lucide-react";
import Navbar from "@/components/shared/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";

interface Category {
  _id?: string;
  name: string;
  slug?: string;
  description?: string;
  listingCount?: number;
}

const DEFAULT_CATEGORIES: Category[] = [
  {
    name: "Electronics",
    slug: "electronics",
    description: "Laptops, monitors, cameras, audio gear, and accessories.",
  },
  {
    name: "Smartphones",
    slug: "smartphones",
    description: "Pre-owned Android and iOS phones with verified condition notes.",
  },
  {
    name: "Furniture & Home",
    slug: "furniture-home",
    description: "Desks, chairs, lamps, cookware, and apartment essentials.",
  },
  {
    name: "Fashion & Bags",
    slug: "fashion-bags",
    description: "Jackets, shoes, backpacks, watches, and everyday wear.",
  },
  {
    name: "Books & Study",
    slug: "books-study",
    description: "Engineering textbooks, reference guides, calculators, and notes.",
  },
  {
    name: "Tools & Gear",
    slug: "tools-gear",
    description: "Power tools, cycling equipment, instruments, and hobby kits.",
  },
];

function getCategoryIcon(name: string) {
  const key = name.toLowerCase();
  if (key.includes("phone") || key.includes("mobile")) return Smartphone;
  if (key.includes("elec") || key.includes("tech") || key.includes("computer")) return Cpu;
  if (key.includes("home") || key.includes("furniture")) return Home;
  if (key.includes("fashion") || key.includes("bag") || key.includes("cloth")) return Shirt;
  if (key.includes("book") || key.includes("study")) return BookOpen;
  if (key.includes("tool") || key.includes("gear")) return Wrench;
  if (key.includes("beauty") || key.includes("life")) return Sparkles;
  return Tags;
}

function toSlug(cat: Category) {
  return (
    cat.slug ||
    cat.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
  );
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;

    async function loadCategories() {
      try {
        const res = await apiFetch<{
          categories?: Category[];
          data?: Category[];
        }>("/api/categories", { credentials: "include" });
        const list = res.categories || res.data || [];
        if (active && list.length > 0) {
          setCategories(list);
        }
      } catch {
        // Keep starter categories when the endpoint is unavailable.
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCategories();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q)
    );
  }, [categories, query]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Browse Categories
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Explore pre-owned listings across verified community categories.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter categories..."
              className="bg-white pl-9 focus-visible:ring-teal-700"
            />
          </div>
        </div>

        {loading ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-36 w-full rounded-xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <Card className="mt-8 border-slate-200 bg-white">
            <CardContent className="flex flex-col items-center py-14 text-center">
              <Tags className="h-10 w-10 text-slate-400" />
              <p className="mt-3 text-sm font-medium text-slate-700">
                No categories match &ldquo;{query}&rdquo;.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((cat) => {
              const Icon = getCategoryIcon(cat.name);
              const slug = toSlug(cat);
              return (
                <Link
                  key={cat._id || slug}
                  href={`/listings?category=${encodeURIComponent(slug)}`}
                  className="group"
                >
                  <Card className="h-full border-slate-200 bg-white transition-all hover:-translate-y-0.5 hover:border-teal-700/40 hover:shadow-md">
                    <CardHeader className="flex flex-row items-start justify-between gap-3 pb-2">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 transition-colors group-hover:bg-teal-700 group-hover:text-white">
                          <Icon className="h-5 w-5" />
                        </span>
                        <div>
                          <CardTitle className="text-base font-semibold text-slate-950 group-hover:text-teal-700">
                            {cat.name}
                          </CardTitle>
                          {typeof cat.listingCount === "number" && (
                            <p className="text-xs text-slate-500">
                              {cat.listingCount} active listings
                            </p>
                          )}
                        </div>
                      </div>
                      <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-teal-700" />
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-slate-600">
                        {cat.description || "Browse verified pre-owned items in this category."}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}