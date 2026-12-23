"use client";

import { useCallback, useEffect, useState } from "react";
import { Users, Search, Ban, CheckCircle2, Eye, ArrowUpRight, X } from "lucide-react";
import { toast } from "react-toastify";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { apiFetch } from "@/lib/api";

interface AdminUser {
  _id: string;
  name: string;
  email: string;
  image?: string | null;
  role: "user" | "seller" | "admin";
  sellerStatus?: "none" | "pending" | "approved" | "rejected";
  isBanned?: boolean;
  createdAt?: string;
}

interface UserOrder {
  _id: string;
  listing?: { title?: string };
  listingTitle?: string;
  amount: number;
  status: string;
  createdAt?: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [userOrders, setUserOrders] = useState<UserOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ users?: AdminUser[]; data?: AdminUser[] }>(
        "/api/admin/users?role=user",
        { credentials: "include" }
      );
      setUsers(res.users || res.data || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load users.");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleBanToggle = async (user: AdminUser) => {
    const nextBanned = !user.isBanned;
    setBusyId(user._id);
    try {
      await apiFetch(`/api/admin/users/${user._id}/ban`, {
        method: "PATCH",
        credentials: "include",
        body: JSON.stringify({ isBanned: nextBanned }),
      });
      setUsers((prev) =>
        prev.map((u) =>
          u._id === user._id ? { ...u, isBanned: nextBanned } : u
        )
      );
      toast.success(
        nextBanned ? `${user.name} has been banned.` : `${user.name} unbanned.`
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update ban status."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handlePromoteToSeller = async (user: AdminUser) => {
    setBusyId(user._id);
    try {
      await apiFetch(`/api/admin/users/${user._id}/role`, {
        method: "PATCH",
        credentials: "include",
        body: JSON.stringify({ role: "seller", sellerStatus: "approved" }),
      });
      setUsers((prev) => prev.filter((u) => u._id !== user._id));
      toast.success(`${user.name} promoted to approved seller.`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to promote user."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleViewDetails = async (user: AdminUser) => {
    setSelectedUser(user);
    setOrdersLoading(true);
    try {
      const res = await apiFetch<{ orders?: UserOrder[] }>(
        `/api/admin/users/${user._id}/orders`,
        { credentials: "include" }
      );
      setUserOrders(res.orders || []);
    } catch {
      setUserOrders([]);
      toast.error("Could not load user's order history.");
    } finally {
      setOrdersLoading(false);
    }
  };

  const filtered = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-950">
            Manage Users
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            View buyer accounts, inspect orders, ban/unban, or promote to seller.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email..."
            className="bg-white pl-9 focus-visible:ring-teal-700"
          />
        </div>
      </div>

      <Card className="overflow-hidden border-slate-200 bg-white">
        <CardContent className="p-0">
          {loading ? (
            <div className="space-y-3 p-6">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center p-12 text-center">
              <Users className="h-10 w-10 text-slate-400" />
              <p className="mt-3 text-sm font-medium text-slate-700">
                No user accounts found.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">User</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Joined</th>
                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filtered.map((user) => (
                    <tr key={user._id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={user.image || undefined} alt={user.name} />
                            <AvatarFallback className="bg-teal-700 text-xs text-white">
                              {(user.name || "U").slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-950">
                              {user.name}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {user.isBanned ? (
                          <Badge
                            variant="outline"
                            className="border-red-200 bg-red-50 text-red-700"
                          >
                            Banned
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="border-emerald-200 bg-emerald-50 text-emerald-800"
                          >
                            Active
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {user.createdAt
                          ? new Date(user.createdAt).toLocaleDateString("en-BD")
                          : "—"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleViewDetails(user)}
                          >
                            <Eye className="mr-1 h-3.5 w-3.5" />
                            Orders
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busyId === user._id}
                            onClick={() => handlePromoteToSeller(user)}
                            className="border-teal-200 text-teal-700 hover:bg-teal-50"
                          >
                            <ArrowUpRight className="mr-1 h-3.5 w-3.5" />
                            Make Seller
                          </Button>
                          <Button
                            size="sm"
                            variant={user.isBanned ? "outline" : "destructive"}
                            disabled={busyId === user._id}
                            onClick={() => handleBanToggle(user)}
                          >
                            {user.isBanned ? (
                              <>
                                <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                                Unban
                              </>
                            ) : (
                              <>
                                <Ban className="mr-1 h-3.5 w-3.5" />
                                Ban
                              </>
                            )}
                          </Button>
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

      {selectedUser && (
        <Card className="border-teal-200 bg-white shadow-sm">
          <CardHeader className="flex flex-row items-start justify-between border-b border-slate-100 pb-4">
            <div>
              <CardTitle className="text-base font-bold text-slate-950">
                {selectedUser.name} — Details &amp; Orders
              </CardTitle>
              <p className="text-xs text-slate-500">{selectedUser.email}</p>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setSelectedUser(null)}
            >
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="pt-4">
            {ordersLoading ? (
              <Skeleton className="h-20 w-full" />
            ) : userOrders.length === 0 ? (
              <p className="text-sm text-slate-500">
                This user has not placed any orders yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {userOrders.map((o) => (
                  <div
                    key={o._id}
                    className="flex items-center justify-between py-2.5 text-sm"
                  >
                    <div>
                      <p className="font-medium text-slate-900">
                        {o.listing?.title || o.listingTitle || `Order #${o._id.slice(-6)}`}
                      </p>
                      <p className="text-xs text-slate-500">
                        {o.createdAt
                          ? new Date(o.createdAt).toLocaleDateString("en-BD")
                          : "—"}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-slate-800">
                        ৳{(o.amount || 0).toLocaleString("en-BD")}
                      </span>
                      <Badge variant="outline" className="capitalize">
                        {o.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}