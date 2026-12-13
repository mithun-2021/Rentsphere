"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  BarChart3,
  Calendar,
  Check,
  DollarSign,
  MessageSquare,
  Package,
  PackagePlus,
  Pause,
  Play,
  Trash2,
  X,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { formatCurrency, formatDate } from "@/lib/format";

interface OwnerBooking {
  id: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  ownerPayout: number;
  totalAmount: number;
  status: string;
  pickupStatus: string;
  returnStatus: string;
  product: { id: string; title: string; slug: string; images: { url: string }[] };
  renter: { id: string; name: string; email: string };
  payment: { receiptNumber: string; status: string } | null;
}

interface OwnerProduct {
  id: string;
  slug: string;
  title: string;
  dailyPrice: number;
  status: string;
  city: string;
  ratingAvg: number;
  images: { url: string }[];
}

interface WithdrawalItem {
  id: string;
  amount: number;
  method: string;
  accountSummary: string;
  status: string;
  createdAt: string;
}

export default function OwnerDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [tab, setTab] = useState<"overview" | "bookings" | "listings" | "calendar" | "payouts" | "messages">("overview");
  const [bookings, setBookings] = useState<OwnerBooking[]>([]);
  const [products, setProducts] = useState<OwnerProduct[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalItem[]>([]);
  const [availableBalance, setAvailableBalance] = useState(0);
  const [totalEarned, setTotalEarned] = useState(0);
  const [messages, setMessages] = useState<{ id: string; content: string; createdAt: string; sender: { name: string }; receiver: { name: string } }[]>([]);
  const [loading, setLoading] = useState(true);

  // Block dates state
  const [blockProductId, setBlockProductId] = useState("");
  const [blockStart, setBlockStart] = useState("");
  const [blockEnd, setBlockEnd] = useState("");
  const [blockReason, setBlockReason] = useState("Owner maintenance");
  const [blockMsg, setBlockMsg] = useState("");

  // Withdrawal state
  const [withdrawAmt, setWithdrawAmt] = useState("");
  const [withdrawMethod, setWithdrawMethod] = useState("Bank Transfer (ACH)");
  const [withdrawMsg, setWithdrawMsg] = useState("");

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const [bRes, pRes, wRes, mRes] = await Promise.all([
      fetch("/api/bookings?role=owner", { cache: "no-store" }),
      fetch(`/api/products?ownerId=${user.id}`, { cache: "no-store" }),
      fetch("/api/withdrawals", { cache: "no-store" }),
      fetch("/api/messages", { cache: "no-store" }),
    ]);

    if (bRes.ok) {
      const b = await bRes.json();
      setBookings(b.bookings || []);
    }
    if (pRes.ok) {
      const p = await pRes.json();
      const list = p.products || [];
      setProducts(list);
      if (list.length > 0 && !blockProductId) setBlockProductId(list[0].id);
    }
    if (wRes.ok) {
      const w = await wRes.json();
      setWithdrawals(w.withdrawals || []);
      setAvailableBalance(w.availableBalance || 0);
      setTotalEarned(w.totalEarned || 0);
    }
    if (mRes.ok) {
      const m = await mRes.json();
      setMessages(m.messages || []);
    }
    setLoading(false);
  }, [user, blockProductId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleBookingAction = async (bookingId: string, action: string) => {
    const res = await fetch(`/api/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (res.ok) loadData();
  };

  const handleToggleProduct = async (productId: string, currentStatus: string) => {
    const nextStatus = currentStatus === "APPROVED" ? "PAUSED" : "APPROVED";
    const res = await fetch(`/api/products/${productId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) loadData();
  };

  const handleDeleteProduct = async (productId: string) => {
    const res = await fetch(`/api/products/${productId}`, { method: "DELETE" });
    if (res.ok) loadData();
  };

  const handleBlockDates = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockProductId || !blockStart || !blockEnd) return;
    const res = await fetch(`/api/products/${blockProductId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        blockStartDate: blockStart,
        blockEndDate: blockEnd,
        blockReason,
      }),
    });
    if (res.ok) {
      setBlockMsg("Dates blocked on availability calendar!");
      setBlockStart("");
      setBlockEnd("");
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/withdrawals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: Number(withdrawAmt),
        method: withdrawMethod,
        accountSummary: "Ending in 4821",
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setWithdrawMsg("Withdrawal request submitted!");
      setWithdrawAmt("");
      loadData();
    } else {
      setWithdrawMsg(data.error || "Withdrawal failed.");
    }
  };

  if (!authLoading && !user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Sign in to view Owner Dashboard</h1>
        <Link href="/auth" className="mt-4 inline-block rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white">
          Sign In
        </Link>
      </div>
    );
  }

  const pendingBookings = bookings.filter((b) => b.status === "PENDING");
  const confirmedBookings = bookings.filter((b) => ["CONFIRMED", "ACTIVE"].includes(b.status));
  const completedBookings = bookings.filter((b) => b.status === "COMPLETED");
  const cancelledBookings = bookings.filter((b) => ["CANCELLED", "REJECTED"].includes(b.status));
  const activeListings = products.filter((p) => p.status === "APPROVED").length;

  // Chart data by booking status
  const chartBars = [
    { label: "Pending", count: pendingBookings.length, color: "bg-amber-400" },
    { label: "Confirmed", count: confirmedBookings.length, color: "bg-blue-500" },
    { label: "Completed", count: completedBookings.length, color: "bg-emerald-500" },
    { label: "Cancelled", count: cancelledBookings.length, color: "bg-rose-400" },
  ];
  const maxBar = Math.max(1, ...chartBars.map((b) => b.count));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
            Rental Partner Business
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
            Owner Dashboard
          </h1>
        </div>
        <div className="flex gap-3">
          <Link
            href="/list-item"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
          >
            <PackagePlus className="h-4 w-4" />
            Add New Listing
          </Link>
          <Link
            href="/dashboard/renter"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
          >
            Renter View
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Total Earnings</p>
          <p className="mt-1 text-xl font-extrabold text-emerald-600">{formatCurrency(totalEarned)}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Active Listings</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900">{activeListings}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Pending Requests</p>
          <p className="mt-1 text-xl font-extrabold text-amber-600">{pendingBookings.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Confirmed</p>
          <p className="mt-1 text-xl font-extrabold text-blue-600">{confirmedBookings.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Completed</p>
          <p className="mt-1 text-xl font-extrabold text-slate-900">{completedBookings.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Cancelled</p>
          <p className="mt-1 text-xl font-extrabold text-rose-500">{cancelledBookings.length}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: "overview", label: "Overview & Analytics", icon: BarChart3 },
          { id: "bookings", label: `Booking Requests (${bookings.length})`, icon: Package },
          { id: "listings", label: `My Listings (${products.length})`, icon: PackagePlus },
          { id: "calendar", label: "Availability Calendar", icon: Calendar },
          { id: "payouts", label: "Payouts & Withdrawals", icon: DollarSign },
          { id: "messages", label: "Customer Messages", icon: MessageSquare },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                tab === t.id ? "bg-slate-900 text-white" : "bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="mt-6">
        {loading ? (
          <p className="text-sm text-slate-500">Loading owner data...</p>
        ) : tab === "overview" ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Interactive Chart */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
              <h2 className="text-base font-bold text-slate-900">Booking Pipeline Analytics</h2>
              <p className="text-xs text-slate-500">Real-time distribution across booking states</p>
              <div className="mt-8 flex h-48 items-end gap-6 px-4">
                {chartBars.map((bar) => (
                  <div key={bar.label} className="flex flex-1 flex-col items-center gap-2">
                    <span className="text-xs font-bold text-slate-800">{bar.count}</span>
                    <div className="flex h-36 w-full items-end rounded-xl bg-slate-100 p-1">
                      <div
                        className={`w-full rounded-lg transition-all duration-500 ${bar.color}`}
                        style={{ height: `${Math.max(12, (bar.count / maxBar) * 100)}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-600">{bar.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Available Payout Card */}
            <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-slate-950 p-6 text-white lg:col-span-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Partner Wallet
                </span>
                <p className="mt-3 text-4xl font-extrabold">{formatCurrency(availableBalance)}</p>
                <p className="mt-1 text-xs text-slate-400">
                  Available for instant withdrawal (Total earned: {formatCurrency(totalEarned)})
                </p>
              </div>
              <button
                onClick={() => setTab("payouts")}
                className="mt-6 w-full rounded-xl bg-emerald-500 py-3 text-xs font-bold text-slate-950 hover:bg-emerald-400"
              >
                Request Withdrawal
              </button>
            </div>
          </div>
        ) : tab === "bookings" ? (
          <div className="space-y-4">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
                    {b.status} &bull; Pickup: {b.pickupStatus} &bull; Return: {b.returnStatus}
                  </span>
                  <h3 className="mt-1.5 text-base font-bold text-slate-900">{b.product.title}</h3>
                  <p className="text-xs text-slate-500">
                    Renter: {b.renter.name} ({b.renter.email}) &bull; {formatDate(b.startDate)} &rarr; {formatDate(b.endDate)}
                  </p>
                  <p className="mt-1 text-xs font-bold text-emerald-600">
                    Your Payout: {formatCurrency(b.ownerPayout)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {b.status === "PENDING" && (
                    <>
                      <button
                        onClick={() => handleBookingAction(b.id, "ACCEPT")}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Accept
                      </button>
                      <button
                        onClick={() => handleBookingAction(b.id, "REJECT")}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700"
                      >
                        <X className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </>
                  )}
                  {b.status === "CONFIRMED" && (
                    <button
                      onClick={() => handleBookingAction(b.id, "MARK_PICKED_UP")}
                      className="rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white"
                    >
                      Mark Picked Up
                    </button>
                  )}
                  {b.status === "ACTIVE" && (
                    <button
                      onClick={() => handleBookingAction(b.id, "MARK_RETURNED")}
                      className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white"
                    >
                      Mark Returned &amp; Inspected
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : tab === "listings" ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <div key={p.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <img
                  src={p.images[0]?.url || "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&q=80"}
                  alt={p.title}
                  className="h-40 w-full object-cover"
                />
                <div className="p-4">
                  <div className="flex items-center justify-between">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        p.status === "APPROVED"
                          ? "bg-emerald-100 text-emerald-700"
                          : p.status === "PENDING"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {p.status}
                    </span>
                    <span className="text-sm font-extrabold text-slate-900">
                      {formatCurrency(p.dailyPrice)}/day
                    </span>
                  </div>
                  <h3 className="mt-2 truncate text-sm font-bold text-slate-900">{p.title}</h3>
                  <div className="mt-4 flex gap-2">
                    {p.status !== "PENDING" && (
                      <button
                        onClick={() => handleToggleProduct(p.id, p.status)}
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-200 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                      >
                        {p.status === "APPROVED" ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                        {p.status === "APPROVED" ? "Pause" : "Resume"}
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteProduct(p.id)}
                      className="inline-flex items-center justify-center rounded-xl border border-rose-200 px-3 py-2 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : tab === "calendar" ? (
          <form onSubmit={handleBlockDates} className="max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold text-slate-900">Block Maintenance / Unavailable Dates</h2>
            <p className="mt-1 text-xs text-slate-500">Prevent renters from booking during selected dates.</p>
            {blockMsg && (
              <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">{blockMsg}</p>
            )}
            <div className="mt-4 space-y-3">
              <select
                value={blockProductId}
                onChange={(e) => setBlockProductId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.title}</option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="date"
                  required
                  value={blockStart}
                  onChange={(e) => setBlockStart(e.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <input
                  type="date"
                  required
                  value={blockEnd}
                  onChange={(e) => setBlockEnd(e.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <input
                type="text"
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                placeholder="Reason (e.g. Scheduled servicing)"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <button type="submit" className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white">
                Block Dates
              </button>
            </div>
          </form>
        ) : tab === "payouts" ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form onSubmit={handleWithdraw} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
              <h2 className="text-base font-bold text-slate-900">Request Withdrawal</h2>
              <p className="mt-1 text-xs text-slate-500">Available: {formatCurrency(availableBalance)}</p>
              {withdrawMsg && (
                <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">{withdrawMsg}</p>
              )}
              <div className="mt-4 space-y-3">
                <input
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  value={withdrawAmt}
                  onChange={(e) => setWithdrawAmt(e.target.value)}
                  placeholder="Amount ($)"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                />
                <select
                  value={withdrawMethod}
                  onChange={(e) => setWithdrawMethod(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs"
                >
                  <option value="Bank Transfer (ACH)">Bank Transfer (ACH)</option>
                  <option value="UPI Instant Payout">UPI Instant Payout</option>
                  <option value="Stripe Express Payout">Stripe Express Payout</option>
                </select>
                <button type="submit" className="w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white">
                  Submit Withdrawal
                </button>
              </div>
            </form>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
              <h2 className="text-base font-bold text-slate-900">Withdrawal History</h2>
              <div className="mt-4 space-y-2">
                {withdrawals.length === 0 ? (
                  <p className="text-xs text-slate-500">No withdrawals requested yet.</p>
                ) : (
                  withdrawals.map((w) => (
                    <div key={w.id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-xs">
                      <div>
                        <p className="font-bold text-slate-900">{w.method}</p>
                        <p className="text-slate-500">{formatDate(w.createdAt)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-extrabold text-slate-900">{formatCurrency(w.amount)}</p>
                        <span className="text-[10px] font-bold text-amber-600">{w.status}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((m) => (
              <div key={m.id} className="rounded-2xl border border-slate-200 bg-white p-4 text-xs">
                <div className="flex justify-between font-bold text-slate-900">
                  <span>{m.sender.name} &rarr; {m.receiver.name}</span>
                  <span className="text-slate-400">{formatDate(m.createdAt)}</span>
                </div>
                <p className="mt-1.5 text-slate-700">{m.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
