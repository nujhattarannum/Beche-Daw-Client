"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export default function HeroSection() {
  return (
    <section className="border-b border-slate-200 bg-gradient-to-b from-teal-50/70 via-white to-white">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <Badge
            variant="outline"
            className="gap-1.5 border-teal-200 bg-teal-50 px-3 py-1 text-teal-800"
          >
            <BadgeCheck className="h-3.5 w-3.5" />
            Verified Community Marketplace
          </Badge>

          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl lg:leading-[1.12]">
            Buy &amp; Sell Pre-Owned Goods{" "}
            <span className="text-teal-700">Safely in Your Community</span>
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Centralized pre-owned commerce with admin-approved sellers, moderated
            listings, backend-verified payments, and AI-assisted search.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              size="lg"
              className="bg-teal-700 hover:bg-teal-800"
              nativeButton={false}
              render={<Link href="/register?role=seller" />}
            >
              Start Selling
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              nativeButton={false}
              render={<Link href="/listings" />}
            >
              Explore Listings
            </Button>
          </div>

          <div className="mt-8 flex flex-wrap gap-6 text-sm text-slate-600">
            <span className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-teal-700" />
              Verified Sellers
            </span>
            <span className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-teal-700" />
              Stripe &amp; SSLCommerz Ready
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="relative"
        >
          <Card className="overflow-hidden border-slate-200 p-3 shadow-lg">
            <div className="grid grid-cols-2 gap-3">
              <img
                src="https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600&q=80"
                alt="Pre-owned laptop"
                className="h-44 w-full rounded-lg object-cover sm:h-52"
              />
              <img
                src="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=600&q=80"
                alt="Pre-owned camera"
                className="h-44 w-full rounded-lg object-cover sm:h-52"
              />
              <img
                src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80"
                alt="Gently used furniture"
                className="col-span-2 h-40 w-full rounded-lg object-cover sm:h-48"
              />
            </div>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}