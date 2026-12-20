// src/app/not-found.tsx
import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <FileQuestion className="h-14 w-14 text-teal-700" />
      <h1 className="mt-4 text-3xl font-extrabold text-slate-950">404 — Page Not Found</h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        The listing or page you requested does not exist or may have been removed.
      </p>
      <Button className="mt-6 bg-teal-700 hover:bg-teal-800" nativeButton={false} render={<Link href="/" />}>
        Return to Homepage
      </Button>
    </div>
  );
}