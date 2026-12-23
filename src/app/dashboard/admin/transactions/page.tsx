"use client";

import { useEffect, useState } from "react";
import { CreditCard } from "lucide-react";
import { toast } from "react-toastify";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";

interface Transaction {
  _id: string;
  transactionId?: string;
  sessionId?: string;
  orderId?: string;
  buyerName?: string;
  sellerName?: string;
  amount: number;
  method?: string;
  status: "succeeded" | "pending" | "failed" | "refunded";
  createdAt?: string;
}

const txStyles: Record<string, string> = {
  succeeded: "border-emerald-200 bg-emerald-50 text-emerald-800",
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  failed: "border-red-200 bg-red-50 text-red-700",
  refunded: "border-slate-200 bg-slate-100 text-slate-700",
};

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await apiFetch<{ transactions?: Transaction[] }>(
          "/api/admin/transactions",
          { credentials: "include" }
        );
        if (active) setTransactions(res.transactions || []);
      } catch (err) {
        if (active) {
          toast.error(
            err instanceof Error ? err.message : "Failed to load transactions."
          );
          setTransactions([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const totalRevenue = transactions
    .filter((t) => t.status === "succeeded")
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-950">
            Manage Transactions
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Monitor all platform payment transactions and settled revenue.
          </p>
        </div>

        <Card className="border-slate-200 bg-white px-4 py-2.5">
          <p className="text-xs font-medium text-slate-500">Platform Revenue</p>
          <p className="text-lg font-bold text-teal-700">
            ৳{totalRevenue.toLocaleString("en-BD")}
          </p>
        </Card>
      </div>

      <Card className="overflow-hidden border-slate-200 bg-white">
        <CardContent className="p-0">
          {loading ? (
            <div className="space-y-3 p-6">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : transactions.length === 0 ? (
            <div className="flex flex-col items-center p-12 text-center">
              <CreditCard className="h-10 w-10 text-slate-400" />
              <p className="mt-3 text-sm font-medium text-slate-700">
                No transactions found.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Transaction ID</th>
                    <th className="px-4 py-3 font-semibold">Order ID</th>
                    <th className="px-4 py-3 font-semibold">Buyer</th>
                    <th className="px-4 py-3 font-semibold">Seller</th>
                    <th className="px-4 py-3 font-semibold">Amount</th>
                    <th className="px-4 py-3 font-semibold">Method</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {transactions.map((tx) => (
                    <tr key={tx._id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">
                        {tx.transactionId || tx.sessionId || tx._id}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">
                        {tx.orderId ? `#${tx.orderId.slice(-8)}` : "—"}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {tx.buyerName || "—"}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {tx.sellerName || "—"}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-950">
                        ৳{tx.amount.toLocaleString("en-BD")}
                      </td>
                      <td className="px-4 py-3 capitalize text-slate-600">
                        {tx.method || "Stripe"}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant="outline"
                          className={`capitalize ${txStyles[tx.status] || txStyles.pending}`}
                        >
                          {tx.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}