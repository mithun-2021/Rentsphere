"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Check, Flag, Percent, ShieldAlert, ShieldCheck, Users, X } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { formatCurrency, formatDate } from "@/lib/format";

interface AdminData {
  stats: {
    totalUsers: number;
    totalProducts: number;
    pendingApprovals: number;
    totalBookings: number;
    gmv: number;
    totalCommission: number;
    openReports: number;
  };
  users: {
    id: string;
    name: string;
    email: string;
    role: string;
    city: string;
    isVerified: boolean;
    isSuspended: boolean;
    _count: { products: number; bookingsAsRenter: number };
  }[];
  products: {
    id: string;
    title: string;
    status: string;
    isFeatured: boolean;
    dailyPrice: number;
    category: { name: string };
    owner: { name: string };
  }[];
  bookings: {
    id: string;
    totalAmount: number;
    platformFee: number;
    status: string;
    createdAt: string;
    product: { title: string };
    renter: { name: string };
    owner: { name: string };
  }[];
  reports: {
    id: string;
    reason: string;
    details: string;
    status: string;
    reporter: { name: string };
    product: { title: string } | null;
  }[];
  coupons: { id: string; code: string; discountPercent: number; maxDiscount: number; isActive: boolean }[];
  settings: { commissionRate: number } | null;
}

export default function AdminDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [tab, setTab] = useState<"listings" | "users" | "bookings" | "reports" | "settings">("listings");
  const [data, setData] = useState<AdminData | null>(null);
  const [commissionPct, setCommissionPct] = useState("10");
  const [newCouponCode, setNewCouponCode] = useState("");
  const [newCouponPct, setNewCouponPct] = useState("15");
  const [statusMsg, setStatusMsg] = useState("");

  const loadAdmin = useCallback(async () => {
    const res = await fetch("/api/admin", { cache: "no-store" });
    if (res.ok) {
      const json: AdminData = await res.json();
      setData(json);
      if (json.settings) {
        setCommissionPct(String(Math.round(json.settings.commissionRate * 100)));
      }
    }
  }, []);

  useEffect(() => {
    if (user?.role === "ADMIN") {
      loadAdmin();
    }
  }, [user, loadAdmin]);

  const adminAction = async (payload: Record<string, unknown>, feedback?: string) => {
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      if (feedback) setStatusMsg(feedback);
      loadAdmin();
    }
  };

  if (!authLoading && (!user || user.role !== "ADMIN")) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <ShieldAlert className="mx-auto h-12 w-12 text-amber-500" />
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Admin Access Required</h1>
        <p className="mt-2 text-sm text-slate-500">
          Please sign in with an Administrator account (e.g. admin@rentsphere.io) to access platform controls.
        </p>
        <Link href="/auth" className="mt-5 inline-block rounded-xl bg-slate-900 px-6 py-3 text-xs font-bold text-white">
          Go to Sign In
        </Link>
      </div>
    );
  }

  if (!data) {
    return <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">Loading admin console...</div>;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-600">
            <ShieldCheck className="h-4 w-4" />
            Platform Administration
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Admin Control Center</h1>
        </div>
        {statusMsg && (
          <div className="rounded-xl bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700">
            {statusMsg}
          </div>
        )}
      </div>

      {/* KPIs */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold text-slate-500">Total GMV</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900">{formatCurrency(data.stats.gmv)}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold text-slate-500">Commission Revenue</p>
          <p className="mt-1 text-xl font-extrabold text-emerald-600">{formatCurrency(data.stats.totalCommission)}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold text-slate-500">Users</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900">{data.stats.totalUsers}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold text-slate-500">Pending Approvals</p>
          <p className="mt-1 text-xl font-extrabold text-amber-600">{data.stats.pendingApprovals}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold text-slate-500">Total Bookings</p>
          <p className="mt-1 text-xl font-extrabold text-blue-600">{data.stats.totalBookings}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-semibold text-slate-500">Open Reports</p>
          <p className="mt-1 text-xl font-extrabold text-rose-600">{data.stats.openReports}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: "listings", label: "Listing Approvals" },
          { id: "users", label: "Users & Owners" },
          { id: "bookings", label: "All Bookings" },
          { id: "reports", label: "Reports & Disputes" },
          { id: "settings", label: "Commissions & Coupons" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === t.id ? "bg-slate-900 text-white" : "bg-white text-slate-600 hover:bg-slate-100"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "listings" && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Owner</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Rate</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.products.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-bold text-slate-900">{p.title}</td>
                    <td className="px-4 py-3 text-slate-600">{p.owner.name}</td>
                    <td className="px-4 py-3 text-slate-600">{p.category.name}</td>
                    <td className="px-4 py-3 font-semibold">{formatCurrency(p.dailyPrice)}/d</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          p.status === "APPROVED"
                            ? "bg-emerald-100 text-emerald-700"
                            : p.status === "PENDING"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        {p.status !== "APPROVED" && (
                          <button
                            onClick={() =>
                              adminAction({ type: "PRODUCT_STATUS", id: p.id, status: "APPROVED" }, `Approved "${p.title}"`)
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white"
                          >
                            <Check className="h-3 w-3" />
                            Approve
                          </button>
                        )}
                        {p.status !== "REJECTED" && (
                          <button
                            onClick={() =>
                              adminAction({ type: "PRODUCT_STATUS", id: p.id, status: "REJECTED" }, `Rejected "${p.title}"`)
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700"
                          >
                            <X className="h-3 w-3" />
                            Reject
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "users" && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Listings / Bookings</th>
                  <th className="px-4 py-3">Account</th>
                  <th className="px-4 py-3 text-right">Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3 font-bold text-slate-900">{u.name}</td>
                    <td className="px-4 py-3 text-slate-600">{u.email}</td>
                    <td className="px-4 py-3">{u.role}</td>
                    <td className="px-4 py-3">
                      {u._count.products} listings &bull; {u._count.bookingsAsRenter} rentals
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          u.isSuspended ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {u.isSuspended ? "SUSPENDED" : "ACTIVE"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {u.role !== "ADMIN" && (
                        <button
                          onClick={() =>
                            adminAction(
                              { type: "USER_SUSPEND", id: u.id, isSuspended: !u.isSuspended },
                              `${u.name} ${!u.isSuspended ? "suspended" : "restored"}`
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                        >
                          <Users className="h-3 w-3" />
                          {u.isSuspended ? "Unsuspend" : "Suspend"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "bookings" && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3">Item</th>
                  <th className="px-4 py-3">Renter</th>
                  <th className="px-4 py-3">Owner</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Fee</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="px-4 py-3 font-bold text-slate-900">{b.product.title}</td>
                    <td className="px-4 py-3">{b.renter.name}</td>
                    <td className="px-4 py-3">{b.owner.name}</td>
                    <td className="px-4 py-3 font-bold">{formatCurrency(b.totalAmount)}</td>
                    <td className="px-4 py-3 text-emerald-600">{formatCurrency(b.platformFee)}</td>
                    <td className="px-4 py-3 font-semibold">{b.status}</td>
                    <td className="px-4 py-3 text-slate-500">{formatDate(b.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "reports" && (
          <div className="space-y-3">
            {data.reports.length === 0 ? (
              <p className="rounded-2xl bg-white p-6 text-sm text-slate-500">No reports submitted.</p>
            ) : (
              data.reports.map((r) => (
                <div key={r.id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 text-xs">
                  <div>
                    <span className="inline-flex items-center gap-1 font-bold text-rose-600">
                      <Flag className="h-3.5 w-3.5" />
                      {r.reason} ({r.status})
                    </span>
                    <p className="mt-1 font-semibold text-slate-900">{r.product?.title || "Platform Report"}</p>
                    <p className="mt-0.5 text-slate-600">{r.details} &mdash; by {r.reporter.name}</p>
                  </div>
                  {r.status === "OPEN" && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => adminAction({ type: "REPORT_STATUS", id: r.id, status: "RESOLVED" }, "Report resolved")}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white"
                      >
                        Resolve
                      </button>
                      <button
                        onClick={() => adminAction({ type: "REPORT_STATUS", id: r.id, status: "DISMISSED" }, "Report dismissed")}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 font-bold text-slate-600"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {tab === "settings" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Percent className="h-4 w-4 text-emerald-600" />
                Platform Commission Rate
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Percentage fee applied to rental subtotals across the marketplace.
              </p>
              <div className="mt-4 flex gap-3">
                <input
                  type="number"
                  min="1"
                  max="40"
                  value={commissionPct}
                  onChange={(e) => setCommissionPct(e.target.value)}
                  className="w-32 rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold"
                />
                <button
                  onClick={() =>
                    adminAction(
                      { type: "COMMISSION_RATE", commissionRate: Number(commissionPct) / 100 },
                      `Commission updated to ${commissionPct}%`
                    )
                  }
                  className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white"
                >
                  Save Rate
                </button>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">Promotions &amp; Coupons</h2>
              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  placeholder="CODE (e.g. SUMMER25)"
                  value={newCouponCode}
                  onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs uppercase"
                />
                <input
                  type="number"
                  placeholder="%"
                  value={newCouponPct}
                  onChange={(e) => setNewCouponPct(e.target.value)}
                  className="w-20 rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <button
                  onClick={() => {
                    if (!newCouponCode) return;
                    adminAction(
                      { type: "CREATE_COUPON", code: newCouponCode, discountPercent: Number(newCouponPct) },
                      `Created coupon ${newCouponCode}`
                    );
                    setNewCouponCode("");
                  }}
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white"
                >
                  Add
                </button>
              </div>
              <div className="mt-4 space-y-2">
                {data.coupons.map((c) => (
                  <div key={c.id} className="flex justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs">
                    <span className="font-mono font-bold text-slate-900">{c.code}</span>
                    <span className="font-semibold text-emerald-600">{c.discountPercent}% off (max ${c.maxDiscount})</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
