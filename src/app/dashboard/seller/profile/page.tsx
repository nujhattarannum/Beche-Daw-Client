"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { authClient, useSession } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";

interface SellerSessionUser {
  name?: string;
  email?: string;
  image?: string | null;
  role?: string;
  sellerStatus?: string;
  businessName?: string;
  businessDescription?: string;
  contactPhone?: string;
  contactAddress?: string;
}

function SellerProfileForm({ sessionUser }: { sessionUser: SellerSessionUser }) {
  const { refetch } = useSession();
  const [name, setName] = useState(sessionUser.name || "");
  const [image, setImage] = useState(sessionUser.image || "");
  const [businessName, setBusinessName] = useState(sessionUser.businessName || "");
  const [businessDescription, setBusinessDescription] = useState(
    sessionUser.businessDescription || ""
  );
  const [contactPhone, setContactPhone] = useState(sessionUser.contactPhone || "");
  const [contactAddress, setContactAddress] = useState(
    sessionUser.contactAddress || ""
  );
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Name is required.");
      return;
    }

    setSaving(true);
    try {
      // 1. Update personal name and avatar via Better-Auth
      const { error } = await authClient.updateUser({
        name: name.trim(),
        image: image.trim() || undefined,
      });

      if (error) {
        throw new Error(error.message || "Failed to update personal details.");
      }

      // 2. Update seller business & contact info on Express backend
      await apiFetch("/api/seller/profile", {
        method: "PATCH",
        credentials: "include",
        body: JSON.stringify({
          businessName: businessName.trim(),
          businessDescription: businessDescription.trim(),
          contactPhone: contactPhone.trim(),
          contactAddress: contactAddress.trim(),
        }),
      });

      await refetch?.();
      toast.success("Seller profile updated!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const displayName = businessName || name || sessionUser.name || "Seller";
  const initials = displayName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <Card className="border-slate-200 shadow-sm">
      <CardHeader className="flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
        <Avatar className="h-14 w-14 shrink-0">
          <AvatarImage src={image || sessionUser.image || undefined} alt={displayName} />
          <AvatarFallback className="bg-teal-700 text-sm font-semibold text-white">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <CardTitle className="truncate text-lg font-bold text-slate-950">
            {displayName}
          </CardTitle>
          <p className="truncate text-sm text-slate-500">{sessionUser.email}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="border-teal-200 bg-teal-50 capitalize text-teal-800"
            >
              {sessionUser.role || "seller"}
            </Badge>
            {sessionUser.sellerStatus && (
              <Badge
                variant="outline"
                className="border-slate-200 bg-slate-50 capitalize text-slate-700"
              >
                Status: {sessionUser.sellerStatus}
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-6">
        <form onSubmit={handleSave} className="space-y-6">
          {/* Personal Details */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Personal Details
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="seller-name" className="text-sm font-medium text-slate-700">
                  Full Name *
                </label>
                <Input
                  id="seller-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="focus-visible:ring-teal-700"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="seller-email" className="text-sm font-medium text-slate-700">
                  Email Address
                </label>
                <Input
                  id="seller-email"
                  value={sessionUser.email || ""}
                  disabled
                  className="bg-slate-50 text-slate-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="seller-image" className="text-sm font-medium text-slate-700">
                Profile Image URL
              </label>
              <Input
                id="seller-image"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://..."
                className="focus-visible:ring-teal-700"
              />
            </div>
          </div>

          {/* Business & Contact Details */}
          <div className="space-y-4 border-t border-slate-100 pt-5">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Business &amp; Contact Information
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="business-name"
                  className="text-sm font-medium text-slate-700"
                >
                  Business / Shop Name
                </label>
                <Input
                  id="business-name"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Chattogram Tech Hub"
                  className="focus-visible:ring-teal-700"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-phone"
                  className="text-sm font-medium text-slate-700"
                >
                  Contact Phone
                </label>
                <Input
                  id="contact-phone"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="e.g. +880 1700-000000"
                  className="focus-visible:ring-teal-700"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contact-address"
                className="text-sm font-medium text-slate-700"
              >
                Business Address / Pickup Location
              </label>
              <Input
                id="contact-address"
                value={contactAddress}
                onChange={(e) => setContactAddress(e.target.value)}
                placeholder="e.g. Agrabad, Chattogram"
                className="focus-visible:ring-teal-700"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="business-description"
                className="text-sm font-medium text-slate-700"
              >
                Business Description
              </label>
              <textarea
                id="business-description"
                rows={4}
                value={businessDescription}
                onChange={(e) => setBusinessDescription(e.target.value)}
                placeholder="Describe what you sell, warranty policies, or pickup details..."
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-1">
            <Button
              type="submit"
              disabled={saving}
              className="w-full bg-teal-700 text-white hover:bg-teal-800 sm:w-auto"
            >
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export default function SellerProfilePage() {
  const { data: session, isPending } = useSession();
  const sessionUser = session?.user as SellerSessionUser | undefined;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">
          Seller Profile
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your business details, contact info, and personal profile.
        </p>
      </div>

      {isPending || !sessionUser ? (
        <div className="h-72 animate-pulse rounded-xl border border-slate-200 bg-slate-100" />
      ) : (
        <SellerProfileForm
          key={`${sessionUser.email || ""}-${sessionUser.name || ""}-${sessionUser.businessName || ""}-${sessionUser.image || ""}`}
          sessionUser={sessionUser}
        />
      )}
    </div>
  );
}