// src/components/home/WhyChooseUs.tsx
import { BadgeCheck, ShieldAlert, Lock, MessageSquareHeart, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const items = [
  { title: "Verified Sellers", desc: "Admin-reviewed seller applications before listing access.", icon: BadgeCheck },
  { title: "Moderated Listings", desc: "Every listing is approved prior to public visibility.", icon: ShieldAlert },
  { title: "Secure Payments", desc: "Server-side verification prevents price tampering or duplicates.", icon: Lock },
  { title: "Community Reviews", desc: "One review per delivered order for real trust scores.", icon: MessageSquareHeart },
  { title: "AI Shopping Assistant", desc: "Grounded recommendations from actual marketplace listings.", icon: Sparkles },
];

export default function WhyChooseUs() {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="mb-10 text-center text-2xl font-bold text-slate-950 sm:text-3xl">
          Why Choose Bechedaw.com?
        </h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(({ title, desc, icon: Icon }) => (
            <Card key={title} className="h-full border-slate-200">
              <CardContent className="p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-bold text-slate-950">{title}</h3>
                <p className="mt-1.5 text-sm text-slate-600">{desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}