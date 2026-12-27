"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  UserRound,
  Check,
  Search,
  ShoppingBag,
  CreditCard,
  ShieldCheck,
  Package,
  Star,
  Sparkles,
} from "lucide-react";

const steps = [
  {
    title: "Create Your Account",
    desc: "Register as a Buyer or apply as a Seller for admin verification.",
    scene: "account",
    bg: "bg-teal-50",
    accent: "bg-teal-600",
    ink: "text-teal-700",
  },
  {
    title: "List or Browse",
    desc: "Post items for moderation or explore approved listings.",
    scene: "browse",
    bg: "bg-sky-50",
    accent: "bg-sky-600",
    ink: "text-sky-700",
  },
  {
    title: "Complete Payment",
    desc: "Complete a secure transaction through the platform.",
    scene: "payment",
    bg: "bg-violet-50",
    accent: "bg-violet-600",
    ink: "text-violet-700",
  },
  {
    title: "Receive & Review",
    desc: "Receive your product and leave a review for the seller.",
    scene: "review",
    bg: "bg-amber-50",
    accent: "bg-amber-600",
    ink: "text-amber-700",
  },
];

function Illustration({ scene }: { scene: string }) {
  if (scene === "account") {
    return (
      <>
        <div className="absolute left-[25%] top-[19%] h-28 w-24 -rotate-6 rounded-2xl border-2 border-teal-200 bg-white p-3 shadow-md">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-teal-100 text-teal-700">
            <UserRound size={24} />
          </div>
          <div className="mx-auto mt-3 h-2 w-14 rounded-full bg-teal-200" />
          <div className="mx-auto mt-2 h-1.5 w-10 rounded-full bg-slate-200" />
        </div>
        <div className="absolute bottom-[16%] right-[19%] flex h-12 w-12 items-center justify-center rounded-full border-4 border-white bg-teal-600 text-white shadow-md">
          <Check size={24} />
        </div>
      </>
    );
  }

  if (scene === "browse") {
    return (
      <>
        <div className="absolute left-[22%] top-[21%] h-24 w-28 -rotate-6 rounded-2xl border-2 border-sky-200 bg-white p-3 shadow-md">
          <div className="flex h-12 items-center justify-center rounded-lg bg-sky-100 text-sky-700">
            <ShoppingBag size={28} />
          </div>
          <div className="mt-2 h-2 w-16 rounded-full bg-sky-200" />
          <div className="mt-1.5 h-1.5 w-10 rounded-full bg-slate-200" />
        </div>
        <div className="absolute bottom-[17%] right-[17%] flex h-12 w-12 items-center justify-center rounded-full border-4 border-white bg-sky-600 text-white shadow-md">
          <Search size={23} />
        </div>
      </>
    );
  }

  if (scene === "payment") {
    return (
      <>
        <div className="absolute left-[18%] top-[30%] flex h-20 w-32 -rotate-6 flex-col justify-between rounded-xl bg-violet-600 p-3 text-white shadow-md">
          <CreditCard size={24} />
          <div className="flex gap-1">
            <span className="h-1.5 w-5 rounded-full bg-white/70" />
            <span className="h-1.5 w-5 rounded-full bg-white/70" />
          </div>
        </div>
        <div className="absolute right-[14%] top-[19%] flex h-16 w-16 items-center justify-center rounded-2xl border-4 border-white bg-violet-100 text-violet-700 shadow-md">
          <ShieldCheck size={34} />
        </div>
      </>
    );
  }

  return (
    <>
      <div className="absolute left-[23%] top-[26%] flex h-24 w-24 -rotate-6 items-center justify-center rounded-2xl border-2 border-amber-300 bg-amber-200 text-amber-800 shadow-md">
        <Package size={52} strokeWidth={1.5} />
      </div>
      <div className="absolute bottom-[17%] right-[12%] flex items-center gap-0.5 rounded-xl border-2 border-amber-200 bg-white px-3 py-2 text-amber-500 shadow-md">
        <Star size={17} fill="currentColor" />
        <Star size={17} fill="currentColor" />
        <Star size={17} fill="currentColor" />
      </div>
    </>
  );
}

export default function HowItWorks() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="border-y border-teal-100 bg-[#f5fbfa] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-teal-700">
            Simple steps
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            How Bechedaw.com Works
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            From creating an account to receiving your order.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <motion.article
              key={step.scene}
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              whileHover={reduceMotion ? undefined : { y: -5 }}
              className="overflow-hidden rounded-3xl border border-teal-100 bg-white shadow-sm"
            >
              <div
                aria-hidden="true"
                className={`relative h-40 overflow-hidden ${step.bg}`}
                style={{
                  backgroundImage:
                    "radial-gradient(circle, rgba(15, 118, 110, 0.13) 1px, transparent 1px)",
                  backgroundSize: "16px 16px",
                }}
              >
                <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-bold text-teal-700 shadow-sm">
                  0{i + 1}
                </span>
                <Sparkles
                  className={`absolute right-5 top-5 h-5 w-5 ${step.ink}`}
                />
                <Illustration scene={step.scene} />
              </div>

              <div className="p-6">
                <span className={`mb-4 block h-1 w-8 rounded-full ${step.accent}`} />
                <h3 className="text-lg font-bold text-slate-950">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {step.desc}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}