"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  CreditCard,
  Flag,
  Heart,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Star,
  Tag,
  Truck,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { formatCurrency, formatDate } from "@/lib/format";

interface ProductDetail {
  id: string;
  slug: string;
  title: string;
  subcategory: string;
  description: string;
  hourlyPrice: number | null;
  dailyPrice: number;
  weeklyPrice: number | null;
  monthlyPrice: number | null;
  securityDeposit: number;
  city: string;
  state: string;
  address: string;
  deliveryOptions: string;
  rentalConditions: string | null;
  ratingAvg: number;
  ratingCount: number;
  category: { id: string; name: string; slug: string };
  images: { id: string; url: string; alt: string | null }[];
  owner: {
    id: string;
    name: string;
    avatarUrl: string | null;
    bio: string | null;
    city: string | null;
    isVerified: boolean;
  };
  reviews: {
    id: string;
    rating: number;
    comment: string;
    createdAt: string;
    author: { name: string; isVerified: boolean };
  }[];
  bookings: { id: string; startDate: string; endDate: string; status: string }[];
}

interface PricingData {
  durationDays: number;
  pricingTier: string;
  effectiveDailyRate: number;
  subtotal: number;
  discountAmount: number;
  securityDeposit: number;
  platformFee: number;
  ownerPayout: number;
  totalAmount: number;
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, wishlistIds, toggleWishlist } = useAuth();
  const id = String(params.id || "");

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);

  // Booking state
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
  const threeDaysLater = new Date(Date.now() + 4 * 86400000)
    .toISOString()
    .split("T")[0];

  const [startDate, setStartDate] = useState(tomorrow);
  const [endDate, setEndDate] = useState(threeDaysLater);
  const [deliveryMethod, setDeliveryMethod] = useState<"PICKUP" | "DELIVERY">("PICKUP");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"CARD" | "UPI" | "NET_BANKING" | "WALLET">("CARD");
  const [gateway, setGateway] = useState<"STRIPE" | "RAZORPAY">("STRIPE");

  const [isAvailable, setIsAvailable] = useState(true);
  const [pricing, setPricing] = useState<PricingData | null>(null);
  const [couponMsg, setCouponMsg] = useState("");
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Message & Report modals
  const [msgOpen, setMsgOpen] = useState(false);
  const [msgText, setMsgText] = useState("");
  const [msgSent, setMsgSent] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("Inaccurate listing");
  const [reportDetails, setReportDetails] = useState("");
  const [reportSent, setReportSent] = useState(false);

  useEffect(() => {
    fetch(`/api/products/${id}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.product) {
          setProduct(d.product);
          if (d.product.deliveryOptions === "DELIVERY") {
            setDeliveryMethod("DELIVERY");
          }
        }
        setLoading(false);
      });
  }, [id]);

  const checkAvailability = useCallback(async () => {
    if (!product || !startDate || !endDate) return;
    const res = await fetch("/api/availability", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: product.id,
        startDate,
        endDate,
        couponCode: couponCode.trim() || null,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setIsAvailable(data.isAvailable);
      setPricing(data.pricing);
      setCouponMsg(data.couponMessage || "");
    }
  }, [product, startDate, endDate, couponCode]);

  useEffect(() => {
    checkAvailability();
  }, [checkAvailability]);

  const handleBookNow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push("/auth");
      return;
    }
    if (!product || !isAvailable) return;
    setBookingError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          startDate,
          endDate,
          deliveryMethod,
          deliveryAddress: deliveryMethod === "DELIVERY" ? deliveryAddress : null,
          couponCode: couponCode.trim() || null,
          paymentMethod,
          gateway,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBookingError(data.error || "Could not complete booking.");
      } else {
        setBookingSuccess(
          `Booking request submitted! Receipt #${data.payment.receiptNumber}. Redirecting to your Renter Dashboard...`
        );
        setTimeout(() => router.push("/dashboard/renter"), 1600);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push("/auth");
      return;
    }
    if (!product || !msgText.trim()) return;
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        receiverId: product.owner.id,
        productId: product.id,
        content: msgText.trim(),
      }),
    });
    if (res.ok) {
      setMsgSent(true);
      setMsgText("");
    }
  };

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push("/auth");
      return;
    }
    if (!product) return;
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: product.id,
        reason: reportReason,
        details: reportDetails,
      }),
    });
    if (res.ok) {
      setReportSent(true);
      setReportDetails("");
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">
        Loading rental details...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Product Not Found</h1>
        <Link href="/explore" className="mt-4 inline-block text-sm text-emerald-600 underline">
          Browse all rentals
        </Link>
      </div>
    );
  }

  const isSaved = wishlistIds.includes(product.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <Link href="/" className="hover:text-slate-900">Home</Link>
        <span>/</span>
        <Link href={`/categories/${product.category.slug}`} className="hover:text-slate-900">
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="font-semibold text-slate-800">{product.title}</span>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left Column: Gallery, Specs, Owner, Reviews */}
        <div className="space-y-8 lg:col-span-7">
          {/* Image Gallery */}
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="relative aspect-[16/10] bg-slate-100">
              <img
                src={
                  product.images[activeImg]?.url ||
                  "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=1000&q=80"
                }
                alt={product.title}
                className="h-full w-full object-cover"
              />
              <button
                onClick={() => toggleWishlist(product.id)}
                className={`absolute right-4 top-4 flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold shadow-md transition ${
                  isSaved
                    ? "bg-rose-500 text-white"
                    : "bg-white/95 text-slate-800 hover:text-rose-500"
                }`}
              >
                <Heart className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} />
                {isSaved ? "Saved" : "Save"}
              </button>
            </div>
            {product.images.length > 1 && (
              <div className="flex gap-3 p-4">
                {product.images.map((img, idx) => (
                  <button
                    key={img.id}
                    onClick={() => setActiveImg(idx)}
                    className={`h-16 w-24 overflow-hidden rounded-xl border-2 transition ${
                      activeImg === idx ? "border-emerald-600" : "border-transparent opacity-70"
                    }`}
                  >
                    <img src={img.url} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Title & Rates */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                {product.category.name} &bull; {product.subcategory}
              </span>
              <div className="flex items-center gap-1 text-sm font-bold text-slate-900">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {product.ratingAvg > 0 ? product.ratingAvg.toFixed(1) : "New"}
                <span className="font-normal text-slate-500">
                  ({product.ratingCount} reviews)
                </span>
              </div>
            </div>

            <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {product.title}
            </h1>

            <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
              <MapPin className="h-4 w-4 text-emerald-600" />
              {product.address}, {product.city}, {product.state}
            </p>

            {/* Pricing Tiers */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {product.hourlyPrice && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">Hourly</p>
                  <p className="mt-1 text-lg font-extrabold text-slate-900">
                    {formatCurrency(product.hourlyPrice)}
                  </p>
                </div>
              )}
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3">
                <p className="text-[11px] font-semibold uppercase text-emerald-700">Daily</p>
                <p className="mt-1 text-lg font-extrabold text-slate-900">
                  {formatCurrency(product.dailyPrice)}
                </p>
              </div>
              {product.weeklyPrice && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">Weekly</p>
                  <p className="mt-1 text-lg font-extrabold text-slate-900">
                    {formatCurrency(product.weeklyPrice)}
                  </p>
                </div>
              )}
              {product.monthlyPrice && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">Monthly</p>
                  <p className="mt-1 text-lg font-extrabold text-slate-900">
                    {formatCurrency(product.monthlyPrice)}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-6 border-t border-slate-100 pt-6">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                Description
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {product.description}
              </p>
            </div>

            {product.rentalConditions && (
              <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800">
                  Rental Conditions &amp; Requirements
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-amber-900">
                  {product.rentalConditions}
                </p>
              </div>
            )}
          </div>

          {/* Owner Card */}
          <div className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-lg font-bold text-emerald-700">
                {product.owner.name.charAt(0)}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-base font-bold text-slate-900">
                    {product.owner.name}
                  </h3>
                  {product.owner.isVerified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      <ShieldCheck className="h-3 w-3" />
                      Verified Partner
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  {product.owner.bio || `Verified owner in ${product.owner.city || product.city}`}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setMsgOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Message Owner
              </button>
              <button
                onClick={() => setReportOpen(true)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-500 hover:text-rose-600"
                title="Report listing"
              >
                <Flag className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Verified Reviews */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Verified Booking Reviews ({product.reviews.length})
            </h2>
            {product.reviews.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                No reviews yet. Be the first verified renter to leave feedback!
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {product.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl border border-slate-100 bg-slate-50 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-900">
                        {rev.author.name}
                      </span>
                      <span className="flex items-center gap-1 text-xs font-bold text-amber-600">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {rev.rating}.0
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-700">
                      {rev.comment}
                    </p>
                    <p className="mt-2 text-[10px] text-slate-400">
                      Verified Rental &bull; {formatDate(rev.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Real-Time Availability & Checkout */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleBookNow}
            className="sticky top-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-lg"
          >
            <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-3xl font-extrabold text-slate-900">
                  {formatCurrency(product.dailyPrice)}
                </span>
                <span className="text-sm text-slate-500"> / day</span>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  isAvailable
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-rose-100 text-rose-700"
                }`}
              >
                {isAvailable ? "Dates Available" : "Dates Unavailable"}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-700">
                  <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                  Start Date
                </label>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium"
                />
              </div>
              <div>
                <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-700">
                  <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                  End Date
                </label>
                <input
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium"
                />
              </div>
            </div>

            {/* Delivery or Pickup */}
            <div className="mt-4">
              <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-slate-700">
                <Truck className="h-3.5 w-3.5 text-emerald-600" />
                Collection Method
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(product.deliveryOptions === "PICKUP" ||
                  product.deliveryOptions === "BOTH") && (
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod("PICKUP")}
                    className={`rounded-xl border py-2 text-xs font-semibold transition ${
                      deliveryMethod === "PICKUP"
                        ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                        : "border-slate-200 text-slate-600"
                    }`}
                  >
                    Local Pickup
                  </button>
                )}
                {(product.deliveryOptions === "DELIVERY" ||
                  product.deliveryOptions === "BOTH") && (
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod("DELIVERY")}
                    className={`rounded-xl border py-2 text-xs font-semibold transition ${
                      deliveryMethod === "DELIVERY"
                        ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                        : "border-slate-200 text-slate-600"
                    }`}
                  >
                    Delivery
                  </button>
                )}
              </div>
              {deliveryMethod === "DELIVERY" && (
                <input
                  type="text"
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Enter delivery street address..."
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
              )}
            </div>

            {/* Coupon */}
            <div className="mt-4">
              <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-700">
                <Tag className="h-3.5 w-3.5 text-emerald-600" />
                Promo Coupon (Try WELCOME15 or RENT20)
              </label>
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="Enter coupon code"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold uppercase"
              />
              {couponMsg && (
                <p className="mt-1 text-[11px] font-medium text-emerald-600">
                  {couponMsg}
                </p>
              )}
            </div>

            {/* Payment Method & Gateway */}
            <div className="mt-4">
              <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-slate-700">
                <CreditCard className="h-3.5 w-3.5 text-emerald-600" />
                Payment Method &amp; Gateway
              </label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(
                      e.target.value as "CARD" | "UPI" | "NET_BANKING" | "WALLET"
                    )
                  }
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium"
                >
                  <option value="CARD">Credit / Debit Card</option>
                  <option value="UPI">UPI Instant Pay</option>
                  <option value="NET_BANKING">Net Banking</option>
                  <option value="WALLET">Digital Wallet</option>
                </select>
                <select
                  value={gateway}
                  onChange={(e) =>
                    setGateway(e.target.value as "STRIPE" | "RAZORPAY")
                  }
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium"
                >
                  <option value="STRIPE">Stripe</option>
                  <option value="RAZORPAY">Razorpay</option>
                </select>
              </div>
              <p className="mt-1 text-[10px] text-slate-400">
                Secured via tokenized gateway checkout. Raw card numbers are never stored.
              </p>
            </div>

            {/* Pricing Breakdown */}
            {pricing && (
              <div className="mt-5 space-y-2 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>
                    Rental ({pricing.durationDays} days &bull; {pricing.pricingTier} rate)
                  </span>
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(pricing.subtotal)}
                  </span>
                </div>
                {pricing.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Coupon Discount</span>
                    <span>-{formatCurrency(pricing.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Refundable Security Deposit</span>
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(pricing.securityDeposit)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-extrabold text-slate-900">
                  <span>Total Due Now</span>
                  <span>{formatCurrency(pricing.totalAmount)}</span>
                </div>
              </div>
            )}

            {bookingError && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                {bookingError}
              </div>
            )}
            {bookingSuccess && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {bookingSuccess}
              </div>
            )}

            <button
              type="submit"
              disabled={!isAvailable || submitting}
              className="mt-5 w-full rounded-xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {submitting
                ? "Processing Secure Booking..."
                : isAvailable
                ? "Request Booking & Pay"
                : "Selected Dates Unavailable"}
            </button>
          </form>
        </div>
      </div>

      {/* Message Owner Modal */}
      {msgOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">
              Message {product.owner.name}
            </h3>
            {msgSent ? (
              <div className="mt-4 space-y-4">
                <p className="rounded-xl bg-emerald-50 p-3 text-xs font-medium text-emerald-700">
                  Message sent! You can continue the conversation in your dashboard.
                </p>
                <button
                  onClick={() => {
                    setMsgOpen(false);
                    setMsgSent(false);
                  }}
                  className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleSendMessage} className="mt-4 space-y-4">
                <textarea
                  required
                  rows={4}
                  value={msgText}
                  onChange={(e) => setMsgText(e.target.value)}
                  placeholder="Ask about pickup times, accessories, or condition..."
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:outline-none"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setMsgOpen(false)}
                    className="flex-1 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white"
                  >
                    Send Message
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Report Listing Modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Report Listing</h3>
            {reportSent ? (
              <div className="mt-4 space-y-4">
                <p className="rounded-xl bg-emerald-50 p-3 text-xs font-medium text-emerald-700">
                  Thank you. Our trust &amp; safety team has received your report.
                </p>
                <button
                  onClick={() => {
                    setReportOpen(false);
                    setReportSent(false);
                  }}
                  className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleReport} className="mt-4 space-y-4">
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-xs font-medium"
                >
                  <option value="Inaccurate listing">Inaccurate listing</option>
                  <option value="Suspicious pricing">Suspicious pricing</option>
                  <option value="Prohibited item">Prohibited item</option>
                </select>
                <textarea
                  required
                  rows={3}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Describe the issue..."
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setReportOpen(false)}
                    className="flex-1 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 rounded-xl bg-rose-600 py-2.5 text-xs font-bold text-white"
                  >
                    Submit Report
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
