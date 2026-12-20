// src/app/unauthorized/page.tsx
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <ShieldAlert className="h-14 w-14 text-red-600" />
      <h1 className="mt-4 text-3xl font-extrabold text-slate-950">Unauthorized Access</h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        Your account role or seller approval status does not permit viewing this route.
      </p>
      <div className="mt-6 flex gap-3">
        <Button className="bg-teal-700 hover:bg-teal-800" nativeButton={false} render={<Link href="/" />}>
          Return to Homepage
        </Button>
        <Button variant="outline" nativeButton={false} render={<Link href="/login" />}>
          Switch Account
        </Button>
      </div>
    </div>
  );
}