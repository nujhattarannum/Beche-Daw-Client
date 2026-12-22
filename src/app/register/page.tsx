"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { signIn, signUp } from "@/lib/auth-client";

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
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const validatePassword = (pwd: string) =>
    pwd.length >= 6 && /[A-Z]/.test(pwd) && /[a-z]/.test(pwd);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      const msg = "Name and email are required.";
      setError(msg);
      toast.error(msg);
      return;
    }
    if (!validatePassword(form.password)) {
      const msg =
        "Password must be at least 6 characters with 1 uppercase and 1 lowercase letter.";
      setError(msg);
      toast.error(msg);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const { error: authError } = await signUp.email({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        image: form.profileImage.trim() || undefined,
        role: form.role,
        sellerStatus: form.role === "seller" ? "pending" : "approved",
      } as Parameters<typeof signUp.email>[0] & {
        role: "user" | "seller";
        sellerStatus: "pending" | "approved";
      });

      if (authError) {
        throw new Error(authError.message || "Registration failed");
      }

      toast.success("Account created successfully!");
      router.push(form.role === "seller" ? "/dashboard/seller" : "/dashboard/user");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Registration failed";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setError("");
    setGoogleLoading(true);
    try {
      const { error: authError } = await signIn.social({
        provider: "google",
        callbackURL: form.role === "seller" ? "/dashboard/seller" : "/dashboard/user",
      });

      if (authError) {
        throw new Error(authError.message || "Google sign-up failed.");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Google sign-up failed.";
      setError(msg);
      toast.error(msg);
      setGoogleLoading(false);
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
            className="focus-visible:ring-teal-700"
          />
          <Input
            type="email"
            placeholder="Email Address *"
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            className="focus-visible:ring-teal-700"
          />

          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="Password (6+ chars, A-Z & a-z) *"
              value={form.password}
              onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
              className="pr-10 focus-visible:ring-teal-700"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-slate-700"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>

          <Input
            placeholder="Profile Image URL (optional)"
            value={form.profileImage}
            onChange={(e) => setForm((p) => ({ ...p, profileImage: e.target.value }))}
            className="focus-visible:ring-teal-700"
          />

          {form.role === "seller" && (
            <p className="text-xs text-slate-500">
              Seller accounts start as{" "}
              <span className="font-semibold text-teal-700">pending</span> until approved by
              an Admin.
            </p>
          )}

          <Button
            type="submit"
            disabled={loading || googleLoading}
            className="w-full bg-teal-700 text-white hover:bg-teal-800"
          >
            {loading ? "Creating account..." : "Register"}
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-xs font-medium uppercase text-slate-400">or</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <Button
          type="button"
          variant="outline"
          disabled={loading || googleLoading}
          onClick={handleGoogleSignUp}
          className="w-full border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
        >
          <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          {googleLoading ? "Redirecting to Google..." : "Continue with Google"}
        </Button>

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