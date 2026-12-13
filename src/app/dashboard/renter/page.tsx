"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  CreditCard,
  Heart,
  MapPin,
  MessageSquare,
  Package,
  Send,
  ShieldCheck,
  Star,
  User as UserIcon,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { formatCurrency, formatDate } from "@/lib/format";
import { ProductCard, ProductCardData } from "@/components/ProductCard";

interface BookingRow {
  id: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  totalAmount: number;
  securityDeposit: number;
  status: string;
  pickupStatus: string;
  returnStatus: string;
  deliveryMethod: string;
  product: {
    id: string;
    slug: string;
    title: string;
    images: { url: string }[];
  };
  owner: { id: string; name: string };
  payment: {
    receiptNumber: string;
    transactionRef: string;
    method: string;
    gateway: string;
    status: string;
    amount: number;
  } | null;
  refunds: { id: string; amount: number; status: string; reason: string }[];
  reviews: { authorId: string }[];
}

interface MessageItem {
  id: string;
  content: string;
  createdAt: string;
  sender: { id: string; name: string };
  receiver: { id: string; name: string };
  product: { title: string } | null;
}

export default function RenterDashboardPage() {
  const { user, loading: authLoading, refreshAuth } = useAuth();
  const [tab, setTab] = useState<"bookings" | "wishlist" | "payments" | "messages" | "profile">("bookings");
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [wishlist, setWishlist] = useState<ProductCardData[]>([]);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Review modal
  const [reviewBooking, setReviewBooking] = useState<BookingRow | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  // Message reply
  const [replyReceiverId, setReplyReceiverId] = useState("");
  const [replyText, setReplyText] = useState("");

  // Profile form
  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [profileCity, setProfileCity] = useState("");
  const [profileBio, setProfileBio] = useState("");
  const [profileMsg, setProfileMsg] = useState("");

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const [bRes, wRes, mRes] = await Promise.all([
      fetch("/api/bookings?role=renter", { cache: "no-store" }),
      fetch("/api/wishlist", { cache: "no-store" }),
      fetch("/api/messages", { cache: "no-store" }),
    ]);
    if (bRes.ok) {
      const bData = await bRes.json();
      setBookings(bData.bookings || []);
    }
    if (wRes.ok) {
      const wData = await wRes.json();
      setWishlist((wData.items || []).map((i: { product: ProductCardData }) => i.product));
    }
    if (mRes.ok) {
      const mData = await mRes.json();
      setMessages(mData.messages || []);
    }
    setProfileName(user.name);
    setProfilePhone(user.phone || "");
    setProfileCity(user.city || "San Francisco");
    setProfileBio(user.bio || "");
    setLoading(false);
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCancelBooking = async (bookingId: string) => {
    const res = await fetch(`/api/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "CANCEL", reason: "Cancelled by renter" }),
    });
    if (res.ok) loadData();
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewBooking) return;
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bookingId: reviewBooking.id,
        rating,
        comment,
      }),
    });
    if (res.ok) {
      setReviewBooking(null);
      setComment("");
      loadData();
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyReceiverId || !replyText.trim()) return;
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ receiverId: replyReceiverId, content: replyText }),
    });
    if (res.ok) {
      setReplyText("");
      loadData();
    }
  };

  const handleProfileSave = async (e: React.FormEvent, verify = false) => {
    e.preventDefault();
    const res = await fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: profileName,
        phone: profilePhone,
        city: profileCity,
        bio: profileBio,
        requestVerification: verify,
      }),
    });
    if (res.ok) {
      setProfileMsg(verify ? "Identity verified!" : "Profile updated.");
      await refreshAuth();
    }
  };

  if (!authLoading && !user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Sign in to view Renter Dashboard</h1>
        <Link href="/auth" className="mt-4 inline-block rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white">
          Sign In
        </Link>
      </div>
    );
  }

  const upcomingCount = bookings.filter((b) => ["PENDING", "CONFIRMED"].includes(b.status)).length;
  const activeCount = bookings.filter((b) => b.status === "ACTIVE").length;
  const completedCount = bookings.filter((b) => b.status === "COMPLETED").length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            Renter Hub
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
            Welcome, {user?.name}
          </h1>
        </div>
        <div className="flex gap-3">
          <Link
            href="/explore"
            className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
          >
            Explore Rentals
          </Link>
          <Link
            href="/dashboard/owner"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
          >
            Switch to Owner View
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Upcoming Bookings</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">{upcomingCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Active Rentals</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600">{activeCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Completed Rentals</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">{completedCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Saved Wishlist</p>
          <p className="mt-1 text-2xl font-extrabold text-rose-500">{wishlist.length}</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: "bookings", label: "My Bookings", icon: Package },
          { id: "wishlist", label: "Wishlist", icon: Heart },
          { id: "payments", label: "Payments & Refunds", icon: CreditCard },
          { id: "messages", label: "Messages", icon: MessageSquare },
          { id: "profile", label: "Profile & Verification", icon: UserIcon },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                tab === t.id
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {loading ? (
          <p className="text-sm text-slate-500">Loading dashboard data...</p>
        ) : tab === "bookings" ? (
          <div className="space-y-4">
            {bookings.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                No rentals booked yet.{" "}
                <Link href="/explore" className="font-bold text-emerald-600 underline">
                  Browse marketplace
                </Link>
              </div>
            ) : (
              bookings.map((b) => {
                const alreadyReviewed = b.reviews.some((r) => r.authorId === user?.id);
                return (
                  <div
                    key={b.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={
                          b.product.images[0]?.url ||
                          "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&q=80"
                        }
                        alt={b.product.title}
                        className="h-20 w-24 rounded-xl object-cover"
                      />
                      <div>
                        <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-700">
                          {b.status}
                        </span>
                        <Link
                          href={`/products/${b.product.slug}`}
                          className="mt-1 block text-base font-bold text-slate-900 hover:text-emerald-600"
                        >
                          {b.product.title}
                        </Link>
                        <p className="text-xs text-slate-500">
                          {formatDate(b.startDate)} &rarr; {formatDate(b.endDate)} ({b.durationDays} days) &bull; Owner: {b.owner.name}
                        </p>
                        <p className="mt-1 text-xs font-semibold text-slate-700">
                          Total Paid: {formatCurrency(b.totalAmount)} (incl. {formatCurrency(b.securityDeposit)} deposit)
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {["PENDING", "CONFIRMED"].includes(b.status) && (
                        <button
                          onClick={() => handleCancelBooking(b.id)}
                          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                        >
                          Cancel &amp; Refund
                        </button>
                      )}
                      {b.status === "COMPLETED" && !alreadyReviewed && (
                        <button
                          onClick={() => setReviewBooking(b)}
                          className="inline-flex items-center gap-1 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-600"
                        >
                          <Star className="h-3.5 w-3.5" />
                          Leave Review
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ) : tab === "wishlist" ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {wishlist.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : tab === "payments" ? (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Receipt #</th>
                  <th className="px-4 py-3 font-semibold">Item</th>
                  <th className="px-4 py-3 font-semibold">Method / Gateway</th>
                  <th className="px-4 py-3 font-semibold">Amount</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map(
                  (b) =>
                    b.payment && (
                      <tr key={b.id}>
                        <td className="px-4 py-3 font-mono font-semibold text-slate-900">
                          {b.payment.receiptNumber}
                        </td>
                        <td className="px-4 py-3 text-slate-700">{b.product.title}</td>
                        <td className="px-4 py-3 text-slate-600">
                          {b.payment.method} ({b.payment.gateway})
                        </td>
                        <td className="px-4 py-3 font-bold text-slate-900">
                          {formatCurrency(b.payment.amount)}
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                            {b.payment.status}
                          </span>
                        </td>
                      </tr>
                    )
                )}
              </tbody>
            </table>
          </div>
        ) : tab === "messages" ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              {messages.length === 0 ? (
                <p className="rounded-2xl bg-white p-6 text-sm text-slate-500">No messages yet.</p>
              ) : (
                messages.map((m) => (
                  <div key={m.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900">
                        {m.sender.name} &rarr; {m.receiver.name}
                      </span>
                      <span className="text-slate-400">{formatDate(m.createdAt)}</span>
                    </div>
                    {m.product && (
                      <p className="mt-0.5 text-[11px] font-semibold text-emerald-600">
                        Re: {m.product.title}
                      </p>
                    )}
                    <p className="mt-2 text-xs text-slate-700">{m.content}</p>
                    {m.sender.id !== user?.id && (
                      <button
                        onClick={() => setReplyReceiverId(m.sender.id)}
                        className="mt-2 text-[11px] font-bold text-emerald-600 hover:underline"
                      >
                        Reply to {m.sender.name}
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
            <form
              onSubmit={handleSendMessage}
              className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5 lg:self-start"
            >
              <h3 className="text-sm font-bold text-slate-900">Send Quick Message</h3>
              <select
                value={replyReceiverId}
                onChange={(e) => setReplyReceiverId(e.target.value)}
                className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              >
                <option value="">Select owner from your bookings...</option>
                {bookings.map((b) => (
                  <option key={b.id} value={b.owner.id}>
                    {b.owner.name} ({b.product.title})
                  </option>
                ))}
              </select>
              <textarea
                rows={4}
                required
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a message..."
                className="mt-3 w-full rounded-xl border border-slate-200 p-3 text-xs"
              />
              <button
                type="submit"
                className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white"
              >
                <Send className="h-3.5 w-3.5" />
                Send Message
              </button>
            </form>
          </div>
        ) : (
          <div className="max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-lg font-bold text-slate-900">Profile &amp; Verification</h2>
              {user?.isVerified ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Identity Verified
                </span>
              ) : (
                <button
                  onClick={(e) => handleProfileSave(e, true)}
                  className="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white"
                >
                  Verify Identity Now
                </button>
              )}
            </div>
            {profileMsg && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                {profileMsg}
              </div>
            )}
            <form onSubmit={(e) => handleProfileSave(e, false)} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Name</label>
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Phone</label>
                  <input
                    type="text"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    <MapPin className="mr-1 inline h-3 w-3" />
                    City
                  </label>
                  <input
                    type="text"
                    value={profileCity}
                    onChange={(e) => setProfileCity(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Bio</label>
                <textarea
                  rows={3}
                  value={profileBio}
                  onChange={(e) => setProfileBio(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white"
              >
                Save Changes
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Review Modal */}
      {reviewBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <form
            onSubmit={handleReviewSubmit}
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl"
          >
            <h3 className="text-lg font-bold text-slate-900">
              Review {reviewBooking.product.title}
            </h3>
            <div className="mt-4">
              <label className="mb-1 block text-xs font-semibold">Rating (1-5)</label>
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 p-2.5 text-sm"
              >
                <option value={5}>5 Stars - Excellent</option>
                <option value={4}>4 Stars - Very Good</option>
                <option value={3}>3 Stars - Good</option>
                <option value={2}>2 Stars - Fair</option>
                <option value={1}>1 Star - Poor</option>
              </select>
            </div>
            <textarea
              required
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience with the item and owner..."
              className="mt-3 w-full rounded-xl border border-slate-200 p-3 text-sm"
            />
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setReviewBooking(null)}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white"
              >
                Submit Review
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
