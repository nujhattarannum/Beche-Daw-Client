"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const initialRole = params.get("role") === "seller" ? "seller" : "user";

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    profileImage: "",
    role: initialRole as "user" | "seller",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const validatePassword = (pwd: string) =>
    pwd.length >= 6 && /[A-Z]/.test(pwd) && /[a-z]/.test(pwd);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      setError("Name and email are required.");
      return;
    }
    if (!validatePassword(form.password)) {
      setError("Password must be at least 6 characters with 1 uppercase and 1 lowercase letter.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Registration failed");

      router.push(form.role === "seller" ? "/dashboard/seller" : "/dashboard/user");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md border-slate-200 shadow-sm">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-slate-950">Create Account</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            {(["user", "seller"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setForm((p) => ({ ...p, role: r }))}
                className={`rounded-lg border py-2.5 text-sm font-semibold transition-colors ${
                  form.role === r
                    ? "border-teal-700 bg-teal-50 text-teal-800"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {r === "user" ? "I want to Buy" : "I want to Sell"}
              </button>
            ))}
          </div>

          <Input
            placeholder="Full Name *"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          />
          <Input
            type="email"
            placeholder="Email Address *"
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
          />
          <Input
            type="password"
            placeholder="Password (6+ chars, A-Z & a-z) *"
            value={form.password}
            onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
          />
          <Input
            placeholder="Profile Image URL (optional)"
            value={form.profileImage}
            onChange={(e) => setForm((p) => ({ ...p, profileImage: e.target.value }))}
          />

          {form.role === "seller" && (
            <p className="text-xs text-slate-500">
              Seller accounts start as <span className="font-semibold text-teal-700">pending</span> until approved by an Admin.
            </p>
          )}

          <Button type="submit" disabled={loading} className="w-full bg-teal-700 hover:bg-teal-800">
            {loading ? "Creating account..." : "Register"}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-teal-700 hover:underline">
            Login
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <Suspense fallback={<div className="text-sm text-slate-500">Loading...</div>}>
        <RegisterForm />
      </Suspense>
    </div>
  );
}