"use client";

import React, { Suspense, useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Calendar,
  Filter,
  Grid,
  Map as MapIcon,
  MapPin,
  Search,
  SlidersHorizontal,
  Star,
} from "lucide-react";
import { ProductCard, ProductCardData } from "@/components/ProductCard";
import { formatCurrency } from "@/lib/format";

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
  subcategories: string[];
}

interface ProductWithCoords extends ProductCardData {
  latitude: number;
  longitude: number;
  subcategory: string;
}

function ExploreContent() {
  const searchParams = useSearchParams();
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [city, setCity] = useState(searchParams.get("city") || "All Cities");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minRating, setMinRating] = useState("0");
  const [delivery, setDelivery] = useState("ALL");
  const [sort, setSort] = useState("featured");
  const [startDate, setStartDate] = useState(searchParams.get("startDate") || "");
  const [endDate, setEndDate] = useState(searchParams.get("endDate") || "");
  const [viewMode, setViewMode] = useState<"grid" | "map">("grid");

  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [products, setProducts] = useState<ProductWithCoords[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMapItem, setSelectedMapItem] = useState<ProductWithCoords | null>(null);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d) => setCategories(d.categories || []));
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (city && city !== "All Cities") params.set("city", city);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (Number(minRating) > 0) params.set("minRating", minRating);
    if (delivery !== "ALL") params.set("delivery", delivery);
    if (sort) params.set("sort", sort);
    if (startDate && endDate) {
      params.set("startDate", startDate);
      params.set("endDate", endDate);
    }

    const res = await fetch(`/api/products?${params.toString()}`, { cache: "no-store" });
    const data = await res.json();
    const list = data.products || [];
    setProducts(list);
    if (list.length > 0) setSelectedMapItem(list[0]);
    setLoading(false);
  }, [q, category, city, minPrice, maxPrice, minRating, delivery, sort, startDate, endDate]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const resetFilters = () => {
    setQ("");
    setCategory("");
    setCity("All Cities");
    setMinPrice("");
    setMaxPrice("");
    setMinRating("0");
    setDelivery("ALL");
    setSort("featured");
    setStartDate("");
    setEndDate("");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header + Search */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Explore Rentals
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {products.length} verified rental items available
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 shadow-sm">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search items..."
              className="w-48 text-sm focus:outline-none sm:w-64"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
            <option value="popular">Most Popular</option>
            <option value="newest">Newest</option>
          </select>

          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
            <button
              onClick={() => setViewMode("grid")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === "grid" ? "bg-slate-900 text-white" : "text-slate-600"
              }`}
            >
              <Grid className="h-3.5 w-3.5" />
              Grid
            </button>
            <button
              onClick={() => setViewMode("map")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === "map" ? "bg-slate-900 text-white" : "text-slate-600"
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              Map
            </button>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Sidebar Filters */}
        <aside className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-3 lg:self-start">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <SlidersHorizontal className="h-4 w-4 text-emerald-600" />
              Filters
            </span>
            <button
              onClick={resetFilters}
              className="text-xs font-semibold text-emerald-600 hover:underline"
            >
              Reset all
            </button>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Location / City
            </label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none"
            >
              <option value="All Cities">All Cities</option>
              <option value="San Francisco">San Francisco, CA</option>
              <option value="Austin">Austin, TX</option>
              <option value="New York">New York, NY</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <Calendar className="h-3.5 w-3.5 text-emerald-600" />
              Availability Dates
            </label>
            <div className="space-y-2">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              />
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Daily Price Range ($)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              />
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Delivery Option
            </label>
            <select
              value={delivery}
              onChange={(e) => setDelivery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800"
            >
              <option value="ALL">Pickup or Delivery</option>
              <option value="PICKUP">Local Pickup Available</option>
              <option value="DELIVERY">Delivery Available</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Minimum Rating
            </label>
            <select
              value={minRating}
              onChange={(e) => setMinRating(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800"
            >
              <option value="0">Any Rating</option>
              <option value="4.5">4.5+ Stars</option>
              <option value="4.8">4.8+ Stars</option>
            </select>
          </div>
        </aside>

        {/* Results Area */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <Filter className="mx-auto h-8 w-8 text-slate-400" />
              <h3 className="mt-3 text-lg font-bold text-slate-900">
                No matching rentals found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Try clearing some filters or searching another city.
              </p>
              <button
                onClick={resetFilters}
                className="mt-4 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white"
              >
                Reset Filters
              </button>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            /* Interactive Map-Based Discovery View */
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="relative h-[520px] overflow-hidden rounded-3xl border border-slate-200 bg-slate-900 p-6 text-white lg:col-span-7">
                <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:20px_20px] opacity-50" />
                <div className="relative z-10 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-800/90 px-3 py-1 text-xs font-semibold">
                    <MapIcon className="h-3.5 w-3.5 text-emerald-400" />
                    Interactive Map Discovery ({products.length} pins)
                  </span>
                </div>

                {/* Plotted Pins */}
                <div className="relative z-10 mt-6 grid h-[400px] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3">
                  {products.map((item) => {
                    const active = selectedMapItem?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setSelectedMapItem(item)}
                        className={`flex flex-col justify-between rounded-2xl border p-3 text-left transition ${
                          active
                            ? "border-emerald-400 bg-emerald-500/20 shadow-lg"
                            : "border-slate-700 bg-slate-800/70 hover:border-slate-500"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <MapPin
                            className={`h-4 w-4 ${
                              active ? "text-emerald-400" : "text-slate-400"
                            }`}
                          />
                          <span className="rounded-full bg-slate-950 px-2 py-0.5 text-[11px] font-bold text-emerald-400">
                            {formatCurrency(item.dailyPrice)}/d
                          </span>
                        </div>
                        <div className="mt-3">
                          <p className="line-clamp-1 text-xs font-bold text-white">
                            {item.title}
                          </p>
                          <p className="mt-0.5 text-[10px] text-slate-400">
                            {item.city} ({item.latitude.toFixed(2)}, {item.longitude.toFixed(2)})
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-5">
                {selectedMapItem && (
                  <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                    <img
                      src={
                        selectedMapItem.images[0]?.url ||
                        "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&q=80"
                      }
                      alt={selectedMapItem.title}
                      className="h-52 w-full rounded-2xl object-cover"
                    />
                    <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                      <span>{selectedMapItem.category.name}</span>
                      <span className="flex items-center gap-1 font-bold text-slate-800">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {selectedMapItem.ratingAvg.toFixed(1)}
                      </span>
                    </div>
                    <h3 className="mt-1 text-lg font-bold text-slate-900">
                      {selectedMapItem.title}
                    </h3>
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5" />
                      {selectedMapItem.city}, {selectedMapItem.state}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                      <div>
                        <span className="text-xl font-extrabold text-slate-900">
                          {formatCurrency(selectedMapItem.dailyPrice)}
                        </span>
                        <span className="text-xs text-slate-500"> / day</span>
                      </div>
                      <Link
                        href={`/products/${selectedMapItem.slug}`}
                        className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        View &amp; Book
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">
          Loading rentals...
        </div>
      }
    >
      <ExploreContent />
    </Suspense>
  );
}
