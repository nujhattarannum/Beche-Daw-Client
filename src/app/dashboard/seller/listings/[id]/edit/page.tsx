"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import { toast } from "react-toastify";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";

interface EditableListing {
  _id: string;
  title: string;
  description: string;
  category: string;
  condition: string;
  price: number;
  location: string;
  images?: string[];
  status?: "pending" | "approved" | "rejected" | "sold";
  hasConfirmedOrders?: boolean;
}

const CATEGORIES = [
  "Electronics",
  "Smartphones",
  "Furniture & Home",
  "Fashion & Bags",
  "Books & Study",
  "Tools & Gear",
];

const CONDITIONS = ["New", "Like New", "Used", "Refurbished"];

export default function EditListingPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasConfirmedOrders, setHasConfirmedOrders] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Electronics");
  const [condition, setCondition] = useState("Used");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (!id) return;
    let active = true;

    async function loadListing() {
      try {
        const res = await apiFetch<{
          listing?: EditableListing;
          data?: EditableListing;
        }>(`/api/listings/${id}`, { credentials: "include" });

        const item = res.listing || res.data;
        if (!active || !item) return;

        setTitle(item.title || "");
        setCategory(item.category || "Electronics");
        setCondition(item.condition || "Used");
        setPrice(item.price != null ? String(item.price) : "");
        setLocation(item.location || "");
        setImageUrl(item.images?.[0] || "");
        setDescription(item.description || "");
        setHasConfirmedOrders(Boolean(item.hasConfirmedOrders || item.status === "sold"));
      } catch (err) {
        if (active) {
          toast.error(
            err instanceof Error ? err.message : "Failed to load listing."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadListing();
    return () => {
      active = false;
    };
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !price || !location.trim() || !description.trim()) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setSaving(true);
    try {
      await apiFetch(`/api/listings/${id}`, {
        method: "PATCH",
        credentials: "include",
        body: JSON.stringify({
          title: title.trim(),
          category,
          condition,
          price: Number(price),
          location: location.trim(),
          images: imageUrl.trim() ? [imageUrl.trim()] : [],
          description: description.trim(),
        }),
      });
      toast.success("Listing updated!");
      router.push("/dashboard/seller/listings");
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update listing."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      <Link
        href="/dashboard/seller/listings"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-teal-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Listings
      </Link>

      {loading ? (
        <Skeleton className="h-96 w-full rounded-xl" />
      ) : (
        <Card className="border-slate-200 bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-slate-950">
              Edit Listing
            </CardTitle>
            <p className="text-sm text-slate-500">
              Update your item details, pricing, or image URL.
            </p>
          </CardHeader>

          <CardContent className="space-y-5">
            {hasConfirmedOrders && (
              <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <p>
                  This listing has existing confirmed orders or is marked sold.
                  Changes to price and core details will not alter past order
                  records.
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="edit-title"
                  className="text-sm font-medium text-slate-700"
                >
                  Item Title *
                </label>
                <Input
                  id="edit-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="focus-visible:ring-teal-700"
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="edit-category"
                    className="text-sm font-medium text-slate-700"
                  >
                    Category
                  </label>
                  <select
                    id="edit-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="edit-condition"
                    className="text-sm font-medium text-slate-700"
                  >
                    Condition
                  </label>
                  <select
                    id="edit-condition"
                    value={condition}
                    onChange={(e) => setCondition(e.target.value)}
                    className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                  >
                    {CONDITIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="edit-price"
                    className="text-sm font-medium text-slate-700"
                  >
                    Price (BDT) *
                  </label>
                  <Input
                    id="edit-price"
                    type="number"
                    min="0"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    disabled={hasConfirmedOrders}
                    className="focus-visible:ring-teal-700 disabled:bg-slate-50"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="edit-location"
                    className="text-sm font-medium text-slate-700"
                  >
                    Location *
                  </label>
                  <Input
                    id="edit-location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="focus-visible:ring-teal-700"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="edit-image"
                  className="text-sm font-medium text-slate-700"
                >
                  Image URL (optional)
                </label>
                <Input
                  id="edit-image"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="focus-visible:ring-teal-700"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="edit-description"
                  className="text-sm font-medium text-slate-700"
                >
                  Description *
                </label>
                <textarea
                  id="edit-description"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                  required
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button
                  type="submit"
                  disabled={saving}
                  className="bg-teal-700 text-white hover:bg-teal-800"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  nativeButton={false}
                  render={<Link href="/dashboard/seller/listings" />}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}