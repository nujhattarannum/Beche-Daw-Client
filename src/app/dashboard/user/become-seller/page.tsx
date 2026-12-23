"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { apiFetch } from "@/lib/api";

interface SellerApplicationState {
  status: "pending" | "approved" | "rejected";
  businessName?: string;
  rejectionReason?: string | null;
}

export default function BecomeASellerPage() {
  const router = useRouter();
  const [application, setApplication] = useState<SellerApplicationState | null>(null);
  const [businessName, setBusinessName] = useState("");
  const [description, setDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [documentUrl, setDocumentUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    async function checkStatus() {
      try {
        const res = await apiFetch<{
          application?: SellerApplicationState | null;
          role?: string;
          sellerStatus?: string;
        }>("/api/user/seller-application", { credentials: "include" });

        if (!active) return;
        if (res.role === "seller" && res.sellerStatus === "approved") {
          router.replace("/dashboard/seller");
          return;
        }
        if (res.application) {
          setApplication(res.application);
        }
      } catch {
        // Ignore if no application yet
      }
    }
    checkStatus();
    return () => {
      active = false;
    };
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName.trim() || !description.trim()) {
      toast.error("Business name and description are required.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ application: SellerApplicationState }>(
        "/api/seller/apply",
        {
          method: "POST",
          credentials: "include",
          body: JSON.stringify({
            businessName: businessName.trim(),
            description: description.trim(),
            phone: phone.trim(),
            location: location.trim(),
            documentUrl: documentUrl.trim(),
          }),
        }
      );
      setApplication(res.application || { status: "pending", businessName });
      toast.success("Seller application submitted for admin review!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-950">
          Become a Seller
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Submit your business details and NID/document link for admin approval.
        </p>
      </div>

      {application && (
        <Card className="border-slate-200 bg-white">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <p className="text-sm font-semibold text-slate-950">
                {application.businessName || "Seller Application"}
              </p>
              {application.status === "rejected" && application.rejectionReason && (
                <p className="mt-1 text-xs text-red-600">
                  Reason: {application.rejectionReason}
                </p>
              )}
            </div>
            <Badge variant="outline" className="capitalize">
              {application.status}
            </Badge>
          </CardContent>
        </Card>
      )}

      {(!application || application.status === "rejected") && (
        <Card className="border-slate-200 bg-white">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Seller Application Form
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">
                  Business Name *
                </label>
                <Input
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  required
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">
                    Phone Number
                  </label>
                  <Input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700">
                    Location
                  </label>
                  <Input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">
                  NID / Document URL
                </label>
                <Input
                  value={documentUrl}
                  onChange={(e) => setDocumentUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">
                  Business Description *
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                  required
                />
              </div>
              <Button
                type="submit"
                disabled={submitting}
                className="bg-teal-700 text-white hover:bg-teal-800"
              >
                {submitting ? "Submitting..." : "Submit Application"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}