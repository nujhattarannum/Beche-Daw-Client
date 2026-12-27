"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  BadgeCheck,
  ShieldAlert,
  Lock,
  MessageSquareHeart,
  Sparkles,
} from "lucide-react";

const items = [
  {
    title: "Verified Sellers",
    desc: "Admin-reviewed seller applications before listing access.",
    icon: BadgeCheck,
  },
  {
    title: "Moderated Listings",
    desc: "Every listing is approved prior to public visibility.",
    icon: ShieldAlert,
  },
  {
    title: "Secure Payments",
    desc: "Server-side verification prevents price tampering or duplicates.",
    icon: Lock,
  },
  {
    title: "Community Reviews",
    desc: "One review per delivered order for real trust scores.",
    icon: MessageSquareHeart,
  },
  {
    title: "AI Shopping Assistant",
    desc: "Grounded recommendations from actual marketplace listings.",
    icon: Sparkles,
  },
];

export default function WhyChooseUs() {
  const reduceMotion = useReducedMotion();
  const [featured, ...rest] = items;
  const FeaturedIcon = featured.icon;

  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-9 text-center">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-teal-700">
            Built for trust
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Why Choose Bechedaw.com?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-600 sm:text-base">
            A safer and more convenient way to buy and sell pre-owned goods.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative flex min-h-64 flex-col justify-end overflow-hidden rounded-3xl bg-gradient-to-br from-teal-600 to-teal-900 p-8 text-white"
          >
            <div
              aria-hidden="true"
              className="absolute -right-12 -top-12 h-48 w-48 rounded-full border-[24px] border-white/10"
            />
            <div
              aria-hidden="true"
              className="absolute right-12 top-12 h-20 w-20 rounded-full bg-white/5"
            />
            <div className="relative">
              <span className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
                <FeaturedIcon className="h-9 w-9" />
              </span>
              <h3 className="text-2xl font-bold">{featured.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-teal-50">
                {featured.desc}
              </p>
            </div>
          </motion.div>

          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-2">
            {rest.map(({ title, desc, icon: Icon }, i) => (
              <motion.div
                key={title}
                initial={reduceMotion ? false : { opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.06 }}
                className="rounded-3xl border border-teal-100 bg-slate-50/60 p-6 transition-all hover:border-teal-300 hover:bg-teal-50/50 hover:shadow-md"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-100 text-teal-700">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-slate-950">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}