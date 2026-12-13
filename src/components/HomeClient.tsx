"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
} from "lucide-react";
import { ProductCard, ProductCardData } from "./ProductCard";
import { useAuth } from "./AuthProvider";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  subcategories: string[];
  productCount: number;
}

export function HeroSearchBar() {
  const router = useRouter();
  const { selectedCity, setSelectedCity } = useAuth();
  const [query, setQuery] = useState("");
  const [city, setCity] = useState(selectedCity || "San Francisco");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSelectedCity(city);
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (city && city !== "All Cities") params.set("city", city);
    if (startDate) params.set("startDate", startDate);
    if (endDate) params.set("endDate", endDate);
    router.push(`/explore?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSearch}
      className="mt-8 rounded-2xl border border-white/20 bg-white p-2.5 shadow-2xl shadow-slate-950/30"
    >
      <div className="grid grid-cols-1 gap-2 md:grid-cols-12">
        <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 px-3.5 py-2.5 md:col-span-4">
          <Search className="h-4 w-4 shrink-0 text-emerald-600" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search cameras, cars, excavators, sofas..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 md:col-span-3">
          <MapPin className="h-4 w-4 shrink-0 text-emerald-600" />
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full bg-transparent text-sm font-medium text-slate-800 focus:outline-none"
          >
            <option value="All Cities">All Cities</option>
            <option value="San Francisco">San Francisco, CA</option>
            <option value="Austin">Austin, TX</option>
            <option value="New York">New York, NY</option>
          </select>
        </div>

        <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 md:col-span-3">
          <Calendar className="h-4 w-4 shrink-0 text-emerald-600" />
          <div className="flex w-full items-center gap-1.5 text-xs">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              aria-label="Start Date"
              className="w-full bg-transparent text-slate-800 focus:outline-none"
            />
            <span className="text-slate-400">-</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              aria-label="End Date"
              className="w-full bg-transparent text-slate-800 focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 md:col-span-2"
        >
          <Search className="h-4 w-4" />
          Search
        </button>
      </div>
    </form>
  );
}

export function PopularNearYouSection({
  products,
}: {
  products: ProductCardData[];
}) {
  const { selectedCity, setSelectedCity } = useAuth();
  const cities = ["San Francisco", "Austin", "New York", "All Cities"];
  const [activeCity, setActiveCity] = useState(selectedCity || "San Francisco");

  const filtered =
    activeCity === "All Cities"
      ? products.slice(0, 4)
      : products.filter((p) => p.city.toLowerCase() === activeCity.toLowerCase()).slice(0, 4);

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
            Local Discovery
          </span>
          <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
            Popular Near You
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Ready for pickup or same-day local delivery in your selected city.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {cities.map((c) => (
            <button
              key={c}
              onClick={() => {
                setActiveCity(c);
                setSelectedCity(c);
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                activeCity === c
                  ? "bg-slate-900 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {filtered.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

export function CategoriesSection({ categories }: { categories: CategoryItem[] }) {
  return (
    <section id="categories" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex items-end justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
            Browse by Need
          </span>
          <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
            Popular Categories
          </h2>
        </div>
        <Link
          href="/explore"
          className="hidden items-center gap-1.5 text-sm font-semibold text-emerald-600 hover:text-emerald-700 sm:inline-flex"
        >
          View all rentals
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/categories/${cat.slug}`}
            className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
          >
            <div className="relative h-52 overflow-hidden">
              <img
                src={cat.imageUrl}
                alt={cat.name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                <div>
                  <span className="inline-block rounded-full bg-emerald-500/90 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    {cat.productCount} listings
                  </span>
                  <h3 className="mt-1.5 text-xl font-bold text-white">{cat.name}</h3>
                </div>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-900 shadow transition group-hover:bg-emerald-500 group-hover:text-white">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </div>
            <div className="p-4">
              <p className="line-clamp-2 text-xs leading-relaxed text-slate-600">
                {cat.description}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {cat.subcategories.slice(0, 3).map((sub) => (
                  <span
                    key={sub}
                    className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                  >
                    {sub}
                  </span>
                ))}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function HowItWorksAndPartner() {
  const [tab, setTab] = useState<"renter" | "owner">("renter");

  const renterSteps = [
    { title: "Search for an item", desc: "Filter by category, city, delivery option, and live calendar dates." },
    { title: "Compare prices & availability", desc: "View daily, weekly, and monthly rates with transparent deposits." },
    { title: "Book & pay securely", desc: "Checkout via Card, UPI, Net Banking, or Wallet with instant receipts." },
    { title: "Collect or receive the item", desc: "Pick up locally or schedule doorstep delivery from verified owners." },
    { title: "Return the item after use", desc: "Complete inspection and receive automatic security deposit release." },
  ];

  const ownerSteps = [
    { title: "Create an account", desc: "Sign up in seconds and verify your identity to build renter trust." },
    { title: "Upload product images", desc: "Showcase your gear, vehicles, furniture, or tools with crisp photos." },
    { title: "Set prices & availability", desc: "Define hourly, daily, weekly, or monthly rates and block dates." },
    { title: "Receive booking requests", desc: "Review renter profiles and accept or decline requests in one click." },
    { title: "Earn money from your products", desc: "Track payouts in your Owner Dashboard and withdraw anytime." },
  ];

  const steps = tab === "renter" ? renterSteps : ownerSteps;

  return (
    <>
      <section id="how-it-works" className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
              Simple &amp; Transparent
            </span>
            <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
              How RentSphere Works
            </h2>
            <div className="mt-6 inline-flex rounded-full border border-slate-200 bg-slate-100 p-1">
              <button
                onClick={() => setTab("renter")}
                className={`rounded-full px-5 py-2 text-xs font-bold transition ${
                  tab === "renter"
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                For Renters
              </button>
              <button
                onClick={() => setTab("owner")}
                className={`rounded-full px-5 py-2 text-xs font-bold transition ${
                  tab === "owner"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                For Owners
              </button>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {steps.map((s, idx) => (
              <div
                key={s.title}
                className="relative rounded-2xl border border-slate-200 bg-slate-50/70 p-5"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-sm font-bold text-white">
                  {idx + 1}
                </div>
                <h3 className="mt-4 text-sm font-bold text-slate-900">{s.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Become a Rental Partner */}
      <section id="partner" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-slate-950 text-white shadow-2xl">
          <div className="grid grid-cols-1 items-center gap-10 p-8 sm:p-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
                <TrendingUp className="h-3.5 w-3.5" />
                Become a Rental Partner
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Turn your idle equipment, vehicles, and furniture into recurring income.
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300">
                Whether you own a single mirrorless camera or a fleet of construction
                machinery, RentSphere protects your assets with verified renters,
                security deposits, and automated payouts.
              </p>
              <div className="mt-6 flex flex-wrap gap-4 text-xs text-slate-300">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Keep 90% of every booking
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  Deposit protection on every order
                </span>
                <span className="flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-emerald-400" />
                  Real-time calendar &amp; analytics
                </span>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/list-item"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
                >
                  Start Earning – List Your Item
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/dashboard/owner"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-900"
                >
                  Open Owner Dashboard
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Sample Partner Earnings
                </p>
                <div className="mt-4 space-y-3">
                  {[
                    { item: "Sony A7S III Cinema Kit", est: "$1,360 / mo", days: "16 days rented" },
                    { item: "Tesla Model 3 Long Range", est: "$2,070 / mo", days: "18 days rented" },
                    { item: "Kubota Mini Excavator", est: "$3,420 / mo", days: "12 days rented" },
                  ].map((row) => (
                    <div
                      key={row.item}
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-white">{row.item}</p>
                        <p className="text-xs text-slate-400">{row.days}</p>
                      </div>
                      <span className="text-sm font-extrabold text-emerald-400">
                        {row.est}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function TestimonialsSection() {
  const reviews = [
    {
      name: "Elena Rostova",
      role: "Commercial Producer, SF",
      quote:
        "We rented two Sony cinema kits and Aputure 600d lights for a 3-day shoot. Saved over \$7,000 compared to buying, and pickup took five minutes.",
      rating: 5,
    },
    {
      name: "Devon Brooks",
      role: "Equipment Partner, Austin",
      quote:
        "My mini excavator and inverter generator used to sit idle between jobs. On RentSphere they generate \$3,000+ every month with zero hassle.",
      rating: 5,
    },
    {
      name: "Maya Lin",
      role: "Event Designer, NYC",
      quote:
        "Having furniture, lighting, and floral arches in one marketplace with verified availability calendars has transformed how we produce pop-ups.",
      rating: 5,
    },
  ];

  return (
    <section className="border-t border-slate-200 bg-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
            Trusted Nationwide
          </span>
          <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
            Stories From Renters &amp; Partners
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {reviews.map((r) => (
            <div
              key={r.name}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/50 p-6"
            >
              <div>
                <div className="flex gap-1">
                  {Array.from({ length: r.rating }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-700">
                  &ldquo;{r.quote}&rdquo;
                </p>
              </div>
              <div className="mt-6 border-t border-slate-200 pt-4">
                <p className="text-sm font-bold text-slate-900">{r.name}</p>
                <p className="text-xs text-slate-500">{r.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
