// src/components/home/StartSellingCta.tsx
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function StartSellingCta() {
  return (
    <section className="px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl rounded-3xl bg-slate-950 px-6 py-14 text-center text-white">
        <h2 className="text-2xl font-bold sm:text-3xl">Ready to sell pre-owned items?</h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-slate-300">
          Apply for seller verification and reach local buyers with protected payments.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button className="bg-teal-700 text-white hover:bg-teal-600" nativeButton={false} render={<Link href="/register?role=seller" />}>
            Start Selling <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
          <Button variant="outline" className="border-slate-700 bg-transparent text-white hover:bg-slate-800" nativeButton={false} render={<Link href="/listings" />}>
            Explore Listings
          </Button>
        </div>
      </div>
    </section>
  );
}