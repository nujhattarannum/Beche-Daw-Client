"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function HeroSection() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(
      trimmed
        ? `/listings?search=${encodeURIComponent(trimmed)}`
        : "/listings"
    );
  };

  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 bg-white">
      {/* Subtle architectural grid background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-40 [mask-image:radial-gradient(ellipse_80%_65%_at_50%_0%,#000_65%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-[28rem] w-[52rem] -translate-x-1/2 rounded-full bg-teal-400/15 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
        {/* Left: Editorial copy + Search + CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="lg:col-span-6"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-200/80 bg-teal-50/80 px-3 py-1 text-[11px] font-medium text-teal-800 backdrop-blur-sm">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-500 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-teal-600" />
            </span>
            Verified Community Marketplace
          </div>

          <h1 className="mt-5 text-3xl font-extrabold tracking-[-0.025em] text-slate-950 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
            Pre-owned goods,{" "}
            <span className="bg-gradient-to-r from-teal-700 via-teal-600 to-emerald-600 bg-clip-text text-transparent">
              bought with confidence.
            </span>
          </h1>

          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
            Every seller is admin-approved, every listing is moderated, and
            every payment is verified server-side.
          </p>

          {/* Inline quick search */}
          <form
            onSubmit={handleSearch}
            className="mt-7 flex max-w-md items-center gap-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-md shadow-slate-900/5 transition-all focus-within:border-teal-500 focus-within:ring-4 focus-within:ring-teal-500/10"
          >
            <div className="flex flex-1 items-center gap-2 pl-2.5">
              <Search className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search laptops, cameras, furniture..."
                className="w-full bg-transparent text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-sm"
              />
            </div>
            <Button
              type="submit"
              size="sm"
              className="rounded-lg bg-teal-700 px-4 text-xs text-white hover:bg-teal-800 sm:text-sm"
            >
              Search
            </Button>
          </form>

          {/* Secondary CTAs */}
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <Button
              size="default"
              variant="outline"
              className="rounded-lg border-slate-200 bg-white px-4 text-xs text-slate-800 hover:border-teal-300 hover:bg-teal-50/60 hover:text-teal-800 sm:text-sm"
              nativeButton={false}
              render={<Link href="/register?role=seller" />}
            >
              Start Selling
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Button>
            <Button
              size="default"
              variant="ghost"
              className="rounded-lg px-3.5 text-xs text-slate-600 hover:bg-slate-100 hover:text-slate-950 sm:text-sm"
              nativeButton={false}
              render={<Link href="/listings" />}
            >
              Browse all listings
            </Button>
          </div>

          {/* Minimal trust bar */}
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
              Admin-approved sellers
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-teal-600" />
              Stripe &amp; SSLCommerz
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-teal-600" />
              AI-assisted search
            </span>
          </div>
        </motion.div>

        {/* Right: Clean bento collage sized to match the left column */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
          className="relative lg:col-span-6"
        >
          <div className="grid h-64 grid-cols-12 grid-rows-2 gap-3 sm:h-[18.5rem] lg:h-[21rem]">
            {/* Tall left feature image */}
            <div className="group col-span-7 row-span-2 overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100 shadow-lg shadow-slate-900/5">
              <img
                src="https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80"
                alt="Pre-owned laptop"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>

            {/* Top right image */}
            <div className="group col-span-5 row-span-1 overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100 shadow-lg shadow-slate-900/5">
              <img
                src="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=600&q=80"
                alt="Pre-owned camera"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>

            {/* Bottom right image */}
            <div className="group col-span-5 row-span-1 overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100 shadow-lg shadow-slate-900/5">
              <img
                src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80"
                alt="Gently used furniture"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </div>

          {/* Floating verification pill */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="mt-3.5 flex items-center justify-between rounded-xl border border-teal-100 bg-white/95 px-3.5 py-2.5 shadow-md shadow-slate-900/5 backdrop-blur-md sm:absolute sm:-bottom-4 sm:left-5 sm:mt-0 sm:w-auto sm:gap-2.5"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-700 text-white">
              <CheckCircle2 className="h-4 w-4" />
            </span>
            <div className="flex-1 sm:flex-none">
              <p className="text-xs font-semibold text-slate-950">
                100% Backend-Verified Checkout
              </p>
              <p className="text-[11px] text-slate-500">
                Server-priced orders with full tracking
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}