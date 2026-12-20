"use client";

import { useState } from "react";
import Link from "next/link";
import { Store, CheckCircle2 } from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";

export default function BecomeSellerPage() {
  const [form, setForm] = useState({
    businessName: "",
    phone: "",
    location: "",
    bio: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.businessName.trim() || !form.phone.trim() || !form.location.trim()) {
      setError("Please fill in your store/display name, phone, and location.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      await apiFetch("/api/sellers/apply", {
        method: "POST",
        credentials: "include",
        body: JSON.stringify(form),
      });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Application failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell role="user">
      <div className="mx-auto max-w-2xl">
        <Card className="border-slate-200 bg-white">
          <CardHeader>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white">
                <Store className="h-5 w-5" />
              </span>
              <div>
                <CardTitle className="text-xl font-bold text-slate-950">
                  Become a Verified Seller
                </CardTitle>
                <p className="text-sm text-slate-500">
                  Submit your details for Admin review to start listing pre-owned items.
                </p>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            {submitted ? (
              <div className="flex flex-col items-center py-8 text-center">
                <CheckCircle2 className="h-12 w-12 text-teal-700" />
                <h3 className="mt-4 text-lg font-bold text-slate-950">
                  Application Submitted
                </h3>
                <p className="mt-2 max-w-sm text-sm text-slate-600">
                  Your seller request is now <span className="font-semibold text-amber-700">pending</span> Admin approval.
                </p>
                <Button
                  className="mt-6 bg-teal-700 text-white hover:bg-teal-800"
                  nativeButton={false}
                  render={<Link href="/dashboard/user" />}
                >
                  Back to Overview
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                    {error}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label htmlFor="businessName" className="text-sm font-medium text-slate-700">
                    Store / Seller Name *
                  </label>
                  <Input
                    id="businessName"
                    placeholder="e.g. Chattogram Tech Hub"
                    value={form.businessName}
                    onChange={(e) => setForm((p) => ({ ...p, businessName: e.target.value }))}
                    className="focus-visible:ring-teal-700"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor="phone" className="text-sm font-medium text-slate-700">
                      Phone Number *
                    </label>
                    <Input
                      id="phone"
                      placeholder="+880 1700-000000"
                      value={form.phone}
                      onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                      className="focus-visible:ring-teal-700"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="location" className="text-sm font-medium text-slate-700">
                      City / Area *
                    </label>
                    <Input
                      id="location"
                      placeholder="e.g. Dhaka, Dhanmondi"
                      value={form.location}
                      onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                      className="focus-visible:ring-teal-700"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="bio" className="text-sm font-medium text-slate-700">
                    Short Description (optional)
                  </label>
                  <textarea
                    id="bio"
                    rows={3}
                    placeholder="What types of pre-owned goods do you plan to sell?"
                    value={form.bio}
                    onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-950 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-teal-700 text-white hover:bg-teal-800 sm:w-auto"
                >
                  {submitting ? "Submitting..." : "Submit Application"}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}