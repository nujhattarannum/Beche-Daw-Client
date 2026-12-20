import Link from "next/link";
import { Clock, XCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function PendingSellerGate({
  status = "pending",
}: {
  status?: "pending" | "rejected";
}) {
  const isRejected = status === "rejected";

  return (
    <Card className="mx-auto max-w-lg border-slate-200 bg-white">
      <CardContent className="flex flex-col items-center p-10 text-center">
        <div
          className={`flex h-14 w-14 items-center justify-center rounded-full ${
            isRejected ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-600"
          }`}
        >
          {isRejected ? <XCircle className="h-7 w-7" /> : <Clock className="h-7 w-7" />}
        </div>

        <h2 className="mt-4 text-xl font-bold text-slate-950">
          {isRejected ? "Seller Application Rejected" : "Seller Approval Pending"}
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {isRejected
            ? "Your seller application was not approved. Please contact support or review your business details before reapplying."
            : "Your seller account is awaiting Admin review. Once approved, you will be able to create listings and access all seller tools."}
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button
            className="bg-teal-700 text-white hover:bg-teal-800"
            nativeButton={false}
            render={<Link href="/" />}
          >
            Browse Marketplace
          </Button>
          {isRejected && (
            <Button variant="outline" nativeButton={false} render={<Link href="/contact" />}>
              Contact Support
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}