"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, ImagePlus, PackagePlus, Plus, Trash2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

interface CategoryOpt {
  id: string;
  name: string;
  subcategories: string[];
}

export default function ListItemPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [categories, setCategories] = useState<CategoryOpt[]>([]);

  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [description, setDescription] = useState("");
  const [hourlyPrice, setHourlyPrice] = useState("");
  const [dailyPrice, setDailyPrice] = useState("");
  const [weeklyPrice, setWeeklyPrice] = useState("");
  const [monthlyPrice, setMonthlyPrice] = useState("");
  const [securityDeposit, setSecurityDeposit] = useState("150");
  const [city, setCity] = useState("San Francisco");
  const [state, setState] = useState("CA");
  const [address, setAddress] = useState("");
  const [deliveryOptions, setDeliveryOptions] = useState("BOTH");
  const [rentalConditions, setRentalConditions] = useState("");
  const [images, setImages] = useState<string[]>([
    "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=1000&q=80",
  ]);
  const [newImgUrl, setNewImgUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d) => {
        const cats = d.categories || [];
        setCategories(cats);
        if (cats.length > 0) {
          setCategoryId(cats[0].id);
          setSubcategory(cats[0].subcategories[0] || "");
        }
      });
  }, []);

  const selectedCategory = categories.find((c) => c.id === categoryId);

  const addImage = () => {
    if (!newImgUrl.trim()) return;
    setImages((prev) => [...prev, newImgUrl.trim()]);
    setNewImgUrl("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push("/auth");
      return;
    }
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          categoryId,
          subcategory,
          description,
          hourlyPrice: hourlyPrice ? Number(hourlyPrice) : null,
          dailyPrice: Number(dailyPrice),
          weeklyPrice: weeklyPrice ? Number(weeklyPrice) : null,
          monthlyPrice: monthlyPrice ? Number(monthlyPrice) : null,
          securityDeposit: Number(securityDeposit || 0),
          city,
          state,
          address,
          deliveryOptions,
          rentalConditions,
          images,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to publish listing.");
      } else {
        setSuccess(true);
        setTimeout(() => router.push("/dashboard/owner"), 1500);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!authLoading && !user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <PackagePlus className="mx-auto h-12 w-12 text-emerald-600" />
        <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
          Sign in to List Your Item
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Create a free account or sign in to start earning from your unused
          equipment, vehicles, or furniture.
        </p>
        <Link
          href="/auth"
          className="mt-6 inline-block rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white"
        >
          Sign In / Create Account
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="border-b border-slate-100 pb-6">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            Become a Rental Partner
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
            List Your Item for Rent
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Submit your item details for admin approval and start receiving
            verified bookings.
          </p>
        </div>

        {error && (
          <div className="mt-6 rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}
        {success && (
          <div className="mt-6 flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">
            <CheckCircle2 className="h-5 w-5" />
            Listing submitted! Redirecting to your Owner Dashboard...
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Canon EOS R5 Mirrorless Camera + 24-70mm Lens"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Category *
              </label>
              <select
                value={categoryId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setCategoryId(nextId);
                  const found = categories.find((c) => c.id === nextId);
                  setSubcategory(found?.subcategories[0] || "");
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Subcategory *
              </label>
              <select
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm"
              >
                {(selectedCategory?.subcategories || []).map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Description &amp; Included Accessories *
              </label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe condition, specs, and everything included in the rental..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm"
              />
            </div>
          </div>

          {/* Pricing */}
          <div>
            <h2 className="text-sm font-bold text-slate-900">Rental Pricing (USD)</h2>
            <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-5">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Hourly ($)
                </label>
                <input
                  type="number"
                  min="0"
                  value={hourlyPrice}
                  onChange={(e) => setHourlyPrice(e.target.value)}
                  placeholder="Optional"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-emerald-700">
                  Daily ($) *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={dailyPrice}
                  onChange={(e) => setDailyPrice(e.target.value)}
                  placeholder="75"
                  className="w-full rounded-xl border border-emerald-300 bg-emerald-50/40 px-3 py-2 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Weekly ($)
                </label>
                <input
                  type="number"
                  min="0"
                  value={weeklyPrice}
                  onChange={(e) => setWeeklyPrice(e.target.value)}
                  placeholder="Optional"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Monthly ($)
                </label>
                <input
                  type="number"
                  min="0"
                  value={monthlyPrice}
                  onChange={(e) => setMonthlyPrice(e.target.value)}
                  placeholder="Optional"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Deposit ($)
                </label>
                <input
                  type="number"
                  min="0"
                  value={securityDeposit}
                  onChange={(e) => setSecurityDeposit(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Location & Delivery */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">City *</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm"
              >
                <option value="San Francisco">San Francisco</option>
                <option value="Austin">Austin</option>
                <option value="New York">New York</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">State *</label>
              <input
                type="text"
                required
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Delivery Options *
              </label>
              <select
                value={deliveryOptions}
                onChange={(e) => setDeliveryOptions(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm"
              >
                <option value="BOTH">Pickup &amp; Delivery</option>
                <option value="PICKUP">Local Pickup Only</option>
                <option value="DELIVERY">Delivery Only</option>
              </select>
            </div>
            <div className="sm:col-span-3">
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Pickup Address / Neighborhood *
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. 540 Howard St, San Francisco"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm"
              />
            </div>
          </div>

          {/* Multiple Images */}
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <ImagePlus className="h-4 w-4 text-emerald-600" />
              Product Images
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={newImgUrl}
                onChange={(e) => setNewImgUrl(e.target.value)}
                placeholder="Paste image URL (https://...)"
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm"
              />
              <button
                type="button"
                onClick={addImage}
                className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {images.map((url, idx) => (
                <div key={idx} className="relative overflow-hidden rounded-xl border border-slate-200">
                  <img src={url} alt="" className="h-24 w-full object-cover" />
                  {images.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setImages(images.filter((_, i) => i !== idx))}
                      className="absolute right-1.5 top-1.5 rounded-full bg-rose-600 p-1 text-white"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              Rental Conditions (Optional)
            </label>
            <input
              type="text"
              value={rentalConditions}
              onChange={(e) => setRentalConditions(e.target.value)}
              placeholder="e.g. Valid ID required at pickup. Return clean and charged."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
          >
            {submitting ? "Submitting Listing..." : "Submit Listing for Approval"}
          </button>
        </form>
      </div>
    </div>
  );
}
