"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, PlusCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";

interface Category {
  _id: string;
  name: string;
}

export default function CreateListingPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState({
    title: "",
    categoryId: "",
    condition: "used",
    price: "",
    location: "",
    imageUrl: "",
    description: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch<{ categories: Category[] }>("/api/categories")
      .then((data) => {
        const list = data.categories || [];
        setCategories(list);
        if (list.length > 0) {
          setForm((p) => ({ ...p, categoryId: p.categoryId || list[0]._id }));
        }
      })
      .catch(() => {
        setError("Failed to load categories.");
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !form.title.trim() ||
      !form.categoryId ||
      !form.price ||
      !form.location.trim() ||
      !form.description.trim()
    ) {
      setError("Please fill in title, category, price, location, and description.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      await apiFetch("/api/listings", {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({
          title: form.title.trim(),
          categoryId: form.categoryId,
          condition: form.condition,
          price: Number(form.price),
          location: form.location.trim(),
          description: form.description.trim(),
          images: form.imageUrl.trim() ? [form.imageUrl.trim()] : [],
        }),
      });
      router.push("/dashboard/seller/listings");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create listing.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Button
        variant="ghost"
        className="-ml-2 text-slate-600"
        nativeButton={false}
        render={<Link href="/dashboard/seller/listings" />}
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to My Listings
      </Button>

      <Card className="border-slate-200 bg-white">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-slate-950">
            Create New Listing
          </CardTitle>
          <p className="text-sm text-slate-500">
            New listings are submitted as{" "}
            <span className="font-semibold text-amber-700">pending</span> until
            approved by an Admin.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="title" className="text-sm font-medium text-slate-700">
                Item Title *
              </label>
              <Input
                id="title"
                placeholder="e.g. iPhone 13 128GB Midnight"
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className="focus-visible:ring-teal-700"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="categoryId" className="text-sm font-medium text-slate-700">
                  Category *
                </label>
                <select
                  id="categoryId"
                  value={form.categoryId}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, categoryId: e.target.value }))
                  }
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none"
                >
                  {categories.length === 0 ? (
                    <option value="">Loading categories...</option>
                  ) : (
                    categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="condition" className="text-sm font-medium text-slate-700">
                  Condition
                </label>
                <select
                  id="condition"
                  value={form.condition}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, condition: e.target.value }))
                  }
                  className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm focus:border-teal-700 focus:outline-none"
                >
                  <option value="new">New</option>
                  <option value="like-new">Like New</option>
                  <option value="used">Used</option>
                  <option value="refurbished">Refurbished</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="price" className="text-sm font-medium text-slate-700">
                  Price (BDT) *
                </label>
                <Input
                  id="price"
                  type="number"
                  min="1"
                  placeholder="25000"
                  value={form.price}
                  onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                  className="focus-visible:ring-teal-700"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="location" className="text-sm font-medium text-slate-700">
                  Location *
                </label>
                <Input
                  id="location"
                  placeholder="e.g. Chattogram, Agrabad"
                  value={form.location}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, location: e.target.value }))
                  }
                  className="focus-visible:ring-teal-700"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="imageUrl" className="text-sm font-medium text-slate-700">
                Image URL *
              </label>
              <Input
                id="imageUrl"
                type="url"
                placeholder="https://images.unsplash.com/..."
                value={form.imageUrl}
                onChange={(e) =>
                  setForm((p) => ({ ...p, imageUrl: e.target.value }))
                }
                className="focus-visible:ring-teal-700"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="description" className="text-sm font-medium text-slate-700">
                Description *
              </label>
              <textarea
                id="description"
                rows={4}
                placeholder="Describe item condition, usage history, accessories included..."
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-950 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
              />
            </div>

            <Button
              type="submit"
              disabled={submitting || !form.categoryId}
              className="w-full bg-teal-700 text-white hover:bg-teal-800 sm:w-auto"
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              {submitting ? "Submitting..." : "Submit Listing"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}