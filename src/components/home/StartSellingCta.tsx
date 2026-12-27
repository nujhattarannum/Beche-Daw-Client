"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function StartSellingCta() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="px-4 py-16 sm:px-6 lg:px-8">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5 }}
        className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-teal-600 via-teal-700 to-teal-900"
      >
        {/* Decorative background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-32 h-80 w-80 rounded-full border-[35px] border-white/5"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 right-0 h-96 w-96 rounded-full border-[45px] border-white/10"
        />

        <div className="relative grid items-center gap-10 px-6 py-12 sm:px-10 lg:grid-cols-[1.4fr_1fr] lg:px-16 lg:py-16">
          {/* CTA content */}
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-teal-50">
              <Sparkles className="h-4 w-4" />
              Become a Seller
            </span>

            <h2 className="mt-5 max-w-xl text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
              Give your pre-owned items a new home.
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-relaxed text-teal-50 sm:text-base">
              Apply for seller verification and connect with local buyers
              through a trusted marketplace with secure payments.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Button
                nativeButton={false}
                render={<Link href="/register?role=seller" />}
                className="h-11 rounded-full bg-white px-6 font-semibold text-teal-800 hover:bg-teal-50"
              >
                Start Selling
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>

              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href="/listings" />}
                className="h-11 rounded-full border-white/40 bg-white/10 px-6 text-white hover:bg-white/20 hover:text-white"
              >
                Explore Listings
              </Button>
            </div>
          </div>

          {/* Marketplace illustration */}
          <div
            aria-hidden="true"
            className="relative mx-auto flex h-52 w-full max-w-sm items-center justify-center sm:h-60"
          >
            <div className="absolute h-44 w-44 rounded-full bg-white/10" />
            <div className="absolute h-56 w-56 rounded-full border border-dashed border-white/25" />

            <motion.div
              animate={reduceMotion ? undefined : { y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="relative flex h-32 w-32 -rotate-6 items-center justify-center rounded-[2rem] border border-white/50 bg-teal-50 text-teal-700 shadow-xl"
            >
              <Store className="h-16 w-16" strokeWidth={1.5} />
            </motion.div>

            <div className="absolute left-4 top-5 flex h-12 w-12 rotate-12 items-center justify-center rounded-2xl bg-white text-teal-700 shadow-lg sm:left-8">
              <ShoppingBag className="h-6 w-6" />
            </div>

            <div className="absolute bottom-5 right-5 flex h-12 w-12 rotate-12 items-center justify-center rounded-2xl bg-teal-200 text-teal-900 shadow-lg sm:right-8">
              <Package className="h-6 w-6" />
            </div>

            <div className="absolute right-7 top-4 flex h-10 w-10 items-center justify-center rounded-xl border border-white/30 bg-teal-600 text-white shadow-md">
              <ShieldCheck className="h-5 w-5" />
            </div>

            <Sparkles className="absolute bottom-8 left-8 h-5 w-5 text-teal-200" />
          </div>
        </div>
      </motion.div>
    </section>
  );
}