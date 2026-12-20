// src/components/home/HowItWorks.tsx
import { UserPlus, Search, CreditCard, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const steps = [
  { step: "01", title: "Create Your Account", desc: "Register as a Buyer or apply as a Seller for admin verification.", icon: UserPlus },
  { step: "02", title: "List or Browse", desc: "Post items for moderation or filter verified listings by price and city.", icon: Search },
  { step: "03", title: "Pay Securely", desc: "Complete backend-verified checkout via Stripe or SSLCommerz.", icon: CreditCard },
  { step: "04", title: "Receive & Review", desc: "Mark the order delivered and leave a rating for the seller.", icon: Star },
];

export default function HowItWorks() {
  return (
    <section className="border-y border-slate-200 bg-slate-50 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="mb-10 text-center text-2xl font-bold text-slate-950 sm:text-3xl">
          How Bechedaw.com Works
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ step, title, desc, icon: Icon }) => (
            <Card key={step} className="h-full border-slate-200 bg-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-bold text-teal-700">STEP {step}</span>
                </div>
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
