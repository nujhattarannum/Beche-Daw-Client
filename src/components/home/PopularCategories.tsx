// src/components/home/PopularCategories.tsx
import Link from "next/link";
import { Smartphone, Sofa, Car, BookOpen, Shirt, Refrigerator } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const categories = [
  { name: "Electronics", slug: "electronics", icon: Smartphone },
  { name: "Furniture", slug: "furniture", icon: Sofa },
  { name: "Vehicles", slug: "vehicles", icon: Car },
  { name: "Books", slug: "books", icon: BookOpen },
  { name: "Fashion", slug: "fashion", icon: Shirt },
  { name: "Home Appliances", slug: "home-appliances", icon: Refrigerator },
];

export default function PopularCategories() {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Popular Categories
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Explore moderated pre-owned items across core community categories.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map(({ name, slug, icon: Icon }) => (
            <Link key={slug} href={`/categories/${slug}`} className="group block h-full">
              <Card className="h-full border-slate-200 transition-all group-hover:-translate-y-0.5 group-hover:border-teal-600 group-hover:bg-teal-50/40">
                <CardContent className="flex h-full flex-col items-center justify-center p-5 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-700 transition-colors group-hover:bg-teal-700 group-hover:text-white">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-3 text-sm font-semibold text-slate-950">{name}</h3>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}