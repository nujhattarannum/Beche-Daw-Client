"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ShoppingBag, Search, Eye, X, RotateCcw } from "lucide-react";
import { toast } from "react-toastify";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";

interface AdminOrder {
  _id: string;
  buyerName?: string;
  buyerEmail?: string;
  listingTitle?: string;
  amount: number;
  status: "pending" | "paid" | "shipped" | "delivered" | "cancelled";
  paymentStatus?: "pending" | "paid" | "failed" | "refunded";
  refundRequested?: boolean;
  createdAt?: string;
}

export default function AdminOrdersPage() {

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [selected, setSelected] = useState<AdminOrder | null>(null);
const [orders, setOrders] = useState<AdminOrder[]>([]);
const [loading, setLoading] = useState(true);



const loadOrders = async () => {
  try {
    const res = await apiFetch<{ orders?: AdminOrder[] }>(
      "/api/admin/orders",
      { credentials: "include" }
    );

    setOrders(res.orders || []);
  } catch (err) {
    toast.error(
      err instanceof Error ? err.message : "Failed to load orders."
    );
    setOrders([]);
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  let ignore = false;

  const fetchOrders = async () => {
    try {
      const res = await apiFetch<{ orders?: AdminOrder[] }>(
        "/api/admin/orders",
        { credentials: "include" }
      );

      if (!ignore) {
        setOrders(res.orders || []);
      }
    } catch (err) {
      if (!ignore) {
        toast.error(
          err instanceof Error ? err.message : "Failed to load orders."
        );
        setOrders([]);
      }
    } finally {
      if (!ignore) {
        setLoading(false);
      }
    }
  };

  fetchOrders();

  return () => {
    ignore = true;
  };
}, []);

  const handleRefund = async (orderId: string, action: "approve" | "reject") => {
    try {
      await apiFetch(`/api/admin/orders/${orderId}/refund`, {
        method: "PATCH",
        credentials: "include",
        body: JSON.stringify({ action }),
      });
      toast.success(
        action === "approve" ? "Refund approved." : "Refund request rejected."
      );
      await loadOrders();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Refund action failed.");
    }
  };

  const visible = useMemo(() => {
    return orders.filter((o) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        o._id.toLowerCase().includes(q) ||
        o.buyerName?.toLowerCase().includes(q) ||
        o.buyerEmail?.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "all" || o.status === statusFilter;
      const pStatus = o.paymentStatus || (o.status === "pending" ? "pending" : "paid");
      const matchesPayment = paymentFilter === "all" || pStatus === paymentFilter;
      const matchesDate =
        !dateFilter || (o.createdAt && o.createdAt.startsWith(dateFilter));
      return matchesSearch && matchesStatus && matchesPayment && matchesDate;
    });
  }, [orders, search, statusFilter, paymentFilter, dateFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-950">
          Manage Orders
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Search orders, filter by status/payment/date, and process refund requests.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Order ID or buyer..."
            className="bg-white pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-md border border-slate-200 bg-white px-3 text-sm"
        >
          <option value="all">All Order Statuses</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          className="h-9 rounded-md border border-slate-200 bg-white px-3 text-sm"
        >
          <option value="all">All Payment Statuses</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
        <Input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="bg-white"
        />
      </div>

      <Card className="overflow-hidden border-slate-200 bg-white">
        <CardContent className="p-0">
          {loading ? (
            <div className="space-y-3 p-6">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : visible.length === 0 ? (
            <div className="flex flex-col items-center p-12 text-center">
              <ShoppingBag className="h-10 w-10 text-slate-400" />
              <p className="mt-3 text-sm font-medium text-slate-700">
                No matching orders found.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Order ID</th>
                    <th className="px-4 py-3 font-semibold">Buyer</th>
                    <th className="px-4 py-3 font-semibold">Amount</th>
                    <th className="px-4 py-3 font-semibold">Order</th>
                    <th className="px-4 py-3 font-semibold">Payment</th>
                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {visible.map((o) => (
                    <tr key={o._id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">
                        #{o._id.slice(-8)}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">
                          {o.buyerName || "Buyer"}
                        </p>
                        <p className="text-xs text-slate-500">{o.buyerEmail}</p>
                      </td>
                      <td className="px-4 py-3 font-medium">
                        ৳{o.amount.toLocaleString("en-BD")}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className="capitalize">
                          {o.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className="capitalize">
                          {o.paymentStatus || (o.status === "pending" ? "pending" : "paid")}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-1.5">
                          <Button size="sm" variant="outline" onClick={() => setSelected(o)}>
                            <Eye className="mr-1 h-3.5 w-3.5" />
                            Details
                          </Button>
                          {o.refundRequested && (
                            <>
                              <Button
                                size="sm"
                                className="bg-amber-600 text-white hover:bg-amber-700"
                                onClick={() => handleRefund(o._id, "approve")}
                              >
                                <RotateCcw className="mr-1 h-3.5 w-3.5" />
                                Refund
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleRefund(o._id, "reject")}
                              >
                                Deny
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {selected && (
        <Card className="border-teal-200 bg-white">
          <CardHeader className="flex flex-row items-start justify-between border-b border-slate-100 pb-3">
            <CardTitle className="text-base font-bold">
              Order Details #{selected._id}
            </CardTitle>
            <Button size="icon-sm" variant="ghost" onClick={() => setSelected(null)}>
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="grid gap-2 pt-4 text-sm sm:grid-cols-2">
            <p><span className="text-slate-500">Item:</span> {selected.listingTitle || "Marketplace Item"}</p>
            <p><span className="text-slate-500">Buyer:</span> {selected.buyerName} ({selected.buyerEmail})</p>
            <p><span className="text-slate-500">Amount:</span> ৳{selected.amount.toLocaleString("en-BD")}</p>
            <p><span className="text-slate-500">Order Status:</span> {selected.status}</p>
            <p><span className="text-slate-500">Payment:</span> {selected.paymentStatus || "paid"}</p>
            <p><span className="text-slate-500">Date:</span> {selected.createdAt ? new Date(selected.createdAt).toLocaleString("en-BD") : "—"}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}