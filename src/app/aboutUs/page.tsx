"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Search,
  Lock,
  BarChart3,
  Users,
  Store,
  Shield,
  BadgeCheck,
  ArrowRight,
} from "lucide-react";
import Navbar from "@/components/shared/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const problemsSolved = [
  {
    title: "Trust & Verification",
    description:
      "Every seller goes through an admin approval workflow before they can publish listings, eliminating anonymous scammers.",
    icon: ShieldCheck,
  },
  {
    title: "Structured Search",
    description:
      "Find exactly what you need by category, price range, condition, and location—no more endless scrolling through chat threads.",
    icon: Search,
  },
  {
    title: "Secure Online Payments",
    description:
      "Transactions run through backend-verified payment gateways (Stripe / SSLCommerz) instead of risky manual transfers.",
    icon: Lock,
  },
  {
    title: "Accountability & Analytics",
    description:
      "Order tracking, verified buyer reviews, and admin oversight keep the marketplace transparent and safe for everyone.",
    icon: BarChart3,
  },
];

const roles = [
  {
    title: "Buyers (Users)",
    icon: Users,
    description:
      "Browse moderated listings, save favorites, complete secure online checkout, track orders, and leave reviews after delivery.",
  },
  {
    title: "Verified Sellers",
    icon: Store,
    description:
      "Apply once for admin approval, then list pre-owned items, manage inventory, fulfill orders, and build a rating-based trust score.",
  },
  {
    title: "Platform Admins",
    icon: Shield,
    description:
      "Approve seller applications, moderate listings before they go live, manage categories and disputes, and monitor platform analytics.",
  },
];

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-slate-200 bg-gradient-to-b from-teal-50/70 via-white to-white py-16 lg:py-20">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <Badge
                variant="outline"
                className="gap-1.5 border-teal-200 bg-teal-50 px-3 py-1 text-teal-800"
              >
                <BadgeCheck className="h-3.5 w-3.5" />
                About Bechedaw.com
              </Badge>
              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
                Replacing Social Group Chaos with a{" "}
                <span className="text-teal-700">Trusted Community Marketplace</span>
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Bechedaw.com is a centralized, role-based platform where community
                members buy and sell pre-owned goods with verified sellers,
                moderated listings, and secure checkout.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Why We Built It */}
        <section className="py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                Why We Built Bechedaw.com
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Buying second-hand goods through informal groups comes with real
                risks. Here is how our platform solves them.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {problemsSolved.map(({ title, description, icon: Icon }) => (
                <Card
                  key={title}
                  className="flex h-full flex-col border-slate-200 transition-colors hover:border-teal-300"
                >
                  <CardContent className="p-6">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-slate-950">
                      {title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Three Stakeholders */}
        <section className="border-y border-slate-200 bg-slate-50 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 text-center">
              <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                How the Ecosystem Works
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Three distinct roles working together to keep every trade safe.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {roles.map(({ title, description, icon: Icon }) => (
                <Card key={title} className="border-slate-200 bg-white">
                  <CardContent className="p-6">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-950 text-white">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-slate-950">
                      {title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl rounded-3xl bg-slate-950 px-6 py-12 text-center text-white sm:px-12">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Ready to join the community?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300 sm:text-base">
              Start discovering verified pre-owned deals or apply to become a
              trusted seller today.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button
                size="lg"
                className="bg-teal-600 text-white hover:bg-teal-500"
                nativeButton={false}
                render={<Link href="/register?role=seller" />}
              >
                Start Selling
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-slate-700 bg-transparent text-white hover:bg-slate-800 hover:text-white"
                nativeButton={false}
                render={<Link href="/listings" />}
              >
                Explore Listings
              </Button>
            </div>
          </div>
        </section>
      </main>

    </div>
  );
}