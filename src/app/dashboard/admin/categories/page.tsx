"use client";

import { useCallback, useEffect, useState } from "react";
import { Tags, Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";

interface Category {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  isActive: boolean;
  listingCount?: number;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
const loadCategories = async () => {
  try {
    const res = await apiFetch<{ categories?: Category[] }>(
      "/api/admin/categories",
      { credentials: "include" }
    );

    setCategories(res.categories || []);
  } catch (err) {
    toast.error(
      err instanceof Error ? err.message : "Failed to load categories."
    );
    setCategories([]);
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  let ignore = false;

  const fetchCategories = async () => {
    try {
      const res = await apiFetch<{ categories?: Category[] }>(
        "/api/admin/categories",
        { credentials: "include" }
      );

      if (!ignore) {
        setCategories(res.categories || []);
      }
    } catch (err) {
      if (!ignore) {
        toast.error(
          err instanceof Error ? err.message : "Failed to load categories."
        );
        setCategories([]);
      }
    } finally {
      if (!ignore) {
        setLoading(false);
      }
    }
  };

  fetchCategories();

  return () => {
    ignore = true;
  };
}, []);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setDescription("");
    setImage("");
    setIsActive(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Category name is required.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
        image: image.trim(),
        isActive,
      };
      if (editingId) {
        await apiFetch(`/api/admin/categories/${editingId}`, {
          method: "PATCH",
          credentials: "include",
          body: JSON.stringify(payload),
        });
        toast.success("Category updated.");
      } else {
        await apiFetch("/api/admin/categories", {
          method: "POST",
          credentials: "include",
          body: JSON.stringify(payload),
        });
        toast.success("Category created.");
      }
      resetForm();
      await loadCategories();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (cat: Category) => {
    setEditingId(cat._id);
    setName(cat.name);
    setDescription(cat.description || "");
    setImage(cat.image || "");
    setIsActive(cat.isActive ?? true);
  };

  const handleDelete = async (cat: Category) => {
    if ((cat.listingCount ?? 0) > 0) {
      toast.error(
        `Cannot delete "${cat.name}" because ${cat.listingCount} listings are attached.`
      );
      return;
    }
    try {
      await apiFetch(`/api/admin/categories/${cat._id}`, {
        method: "DELETE",
        credentials: "include",
      });
      setCategories((prev) => prev.filter((c) => c._id !== cat._id));
      toast.success("Category deleted.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Cannot delete category."
      );
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-950">
          Manage Categories
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Full CRUD for marketplace categories. Categories with listings cannot be deleted.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border-slate-200 bg-white lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              {editingId ? "Edit Category" : "Create Category"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">Name *</label>
                <Input value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">Description</label>
                <Input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">Image URL</label>
                <Input
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://..."
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                Active
              </label>
              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-teal-700 text-white hover:bg-teal-800"
                >
                  <Plus className="mr-1.5 h-4 w-4" />
                  {saving ? "Saving..." : editingId ? "Update" : "Add"}
                </Button>
                {editingId && (
                  <Button type="button" variant="outline" onClick={resetForm}>
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-slate-200 bg-white lg:col-span-2">
          <CardContent className="p-0">
            {loading ? (
              <div className="space-y-3 p-6">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : categories.length === 0 ? (
              <div className="flex flex-col items-center p-12 text-center">
                <Tags className="h-10 w-10 text-slate-400" />
                <p className="mt-3 text-sm font-medium text-slate-700">
                  No categories yet.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {categories.map((cat) => (
                  <div
                    key={cat._id}
                    className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-slate-50/70"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate font-medium text-slate-950">
                          {cat.name}
                        </p>
                        <Badge
                          variant="outline"
                          className={
                            cat.isActive
                              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                              : "border-slate-200 bg-slate-100 text-slate-600"
                          }
                        >
                          {cat.isActive ? "Active" : "Inactive"}
                        </Badge>
                        {typeof cat.listingCount === "number" && (
                          <span className="text-xs text-slate-500">
                            {cat.listingCount} listings
                          </span>
                        )}
                      </div>
                      {cat.description && (
                        <p className="truncate text-xs text-slate-500">
                          {cat.description}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        onClick={() => handleEdit(cat)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        onClick={() => handleDelete(cat)}
                        className="text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}