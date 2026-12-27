"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Laptop,
  Smartphone,
  Sofa,
  CarFront,
  BookOpen,
  Shirt,
  Refrigerator,
  Wrench,
  Tags,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";

interface Category {
  _id: string;
  name: string;
}

const categoryStyles = [
  {
    match: /phone|mobile/,
    icon: Smartphone,
    bg: "bg-sky-100",
    ink: "text-sky-700",
    orb: "bg-sky-300/50",
  },
  {
    match: /elec|tech|computer/,
    icon: Laptop,
    bg: "bg-teal-100",
    ink: "text-teal-700",
    orb: "bg-teal-300/50",
  },
  {
    match: /appliance|kitchen/,
    icon: Refrigerator,
    bg: "bg-cyan-100",
    ink: "text-cyan-700",
    orb: "bg-cyan-300/50",
  },
  {
    match: /furniture|home/,
    icon: Sofa,
    bg: "bg-amber-100",
    ink: "text-amber-800",
    orb: "bg-amber-300/50",
  },
  {
    match: /vehicle|car|bike/,
    icon: CarFront,
    bg: "bg-indigo-100",
    ink: "text-indigo-700",
    orb: "bg-indigo-300/50",
  },
  {
    match: /book|study/,
    icon: BookOpen,
    bg: "bg-violet-100",
    ink: "text-violet-700",
    orb: "bg-violet-300/50",
  },
  {
    match: /fashion|bag|cloth/,
    icon: Shirt,
    bg: "bg-rose-100",
    ink: "text-rose-700",
    orb: "bg-rose-300/50",
  },
  {
    match: /tool|gear/,
    icon: Wrench,
    bg: "bg-orange-100",
    ink: "text-orange-700",
    orb: "bg-orange-300/50",
  },
];

const fallbackStyle = {
  icon: Tags,
  bg: "bg-teal-100",
  ink: "text-teal-700",
  orb: "bg-teal-300/50",
};

function getCategoryStyle(name: string) {
  return (
    categoryStyles.find((style) =>
      style.match.test(name.toLowerCase())
    ) || fallbackStyle
  );
}

export default function PopularCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    let active = true;

    async function loadCategories() {
      try {
        const res = await apiFetch<{
          categories?: Category[];
          data?: Category[];
        }>("/api/categories", { credentials: "include" });

        const list = (res.categories || res.data || []).filter(
          (c) => Boolean(c._id)
        );

        if (active) setCategories(list.slice(0, 6));
      } catch {
        if (active) setCategories([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCategories();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-9 text-center">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-teal-700">
            Explore the marketplace
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Popular Categories
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            Find your next pre-owned favorite by category.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-44 w-full rounded-3xl" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <p className="text-center text-sm text-slate-500">
            No categories available yet.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((cat, i) => {
              const style = getCategoryStyle(cat.name);
              const Icon = style.icon;

              return (
                <motion.div
                  key={cat._id}
                  initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.35, delay: i * 0.06 }}
                  whileHover={reduceMotion ? undefined : { y: -6 }}
                >
                  <Link
                    href={`/listings?categoryId=${encodeURIComponent(cat._id)}`}
                    className={`group relative flex min-h-44 flex-col overflow-hidden rounded-3xl border border-black/5 p-5 transition-shadow hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700 ${style.bg}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute -right-8 -top-8 h-28 w-28 rounded-full ${style.orb}`}
                    />
                    <span
                      aria-hidden="true"
                      className={`absolute bottom-12 left-3 h-3 w-3 rounded-full ${style.orb}`}
                    />

                    <div className="relative flex flex-1 items-center justify-center py-3">
                      <div
                        className={`flex h-20 w-20 -rotate-6 items-center justify-center rounded-[1.6rem] bg-white/75 shadow-sm transition-transform duration-300 group-hover:rotate-0 group-hover:scale-110 motion-reduce:transform-none ${style.ink}`}
                      >
                        <Icon size={40} strokeWidth={1.7} />
                      </div>
                    </div>

                    <div className="relative mt-4 flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold leading-tight text-slate-900">
                        {cat.name}
                      </h3>
                      <ArrowUpRight
                        className={`h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${style.ink}`}
                      />
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}