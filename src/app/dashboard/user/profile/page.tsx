"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { authClient, useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";

interface UserSession {
  name?: string;
  email?: string;
  image?: string | null;
  phone?: string;
  address?: string;
}

function ProfileForm({ user }: { user: UserSession }) {
  const { refetch } = useSession();
  const [name, setName] = useState(user.name || "");
  const [image, setImage] = useState(user.image || "");
  const [phone, setPhone] = useState(user.phone || "");
  const [address, setAddress] = useState(user.address || "");
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Name is required.");
      return;
    }

    setSaving(true);
    try {
      const { error } = await authClient.updateUser({
        name: name.trim(),
        image: image.trim() || undefined,
      });
      if (error) throw new Error(error.message || "Failed to update profile.");

      await apiFetch("/api/user/profile", {
        method: "PATCH",
        credentials: "include",
        body: JSON.stringify({
          phone: phone.trim(),
          address: address.trim(),
        }),
      });

      await refetch?.();
      toast.success("Profile updated!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="border-slate-200 bg-white">
      <CardHeader className="flex flex-row items-center gap-4 border-b border-slate-100">
        <Avatar className="h-14 w-14">
          <AvatarImage src={image || user.image || undefined} alt={name} />
          <AvatarFallback className="bg-teal-700 text-white">
            {(name || "U").slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div>
          <CardTitle className="text-lg font-bold">{name || "User"}</CardTitle>
          <p className="text-sm text-slate-500">{user.email}</p>
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">Name *</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">
                Phone Number
              </label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700">
              Profile Image URL
            </label>
            <Input value={image} onChange={(e) => setImage(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700">Address</label>
            <Input value={address} onChange={(e) => setAddress(e.target.value)} />
          </div>
          <Button
            type="submit"
            disabled={saving}
            className="bg-teal-700 text-white hover:bg-teal-800"
          >
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export default function UserProfilePage() {
  const { data: session, isPending } = useSession();
  const user = session?.user as UserSession | undefined;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-950">
          Profile Management
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Update your name, avatar, phone number, and delivery address.
        </p>
      </div>
      {isPending || !user ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : (
        <ProfileForm
          key={`${user.email || ""}-${user.name || ""}-${user.image || ""}`}
          user={user}
        />
      )}
    </div>
  );
}