import React from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProductCard, ProductCardData } from "@/components/ProductCard";
import {
  CategoriesSection,
  HeroSearchBar,
  HowItWorksAndPartner,
  PopularNearYouSection,
  TestimonialsSection,
} from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [rawCategories, approvedProducts] = await Promise.all([
    prisma.category.findMany({
      orderBy: { displayOrder: "asc" },
      include: {
        _count: { select: { products: { where: { status: "APPROVED" } } } },
      },
    }),
    prisma.product.findMany({
      where: { status: "APPROVED" },
      orderBy: [{ isFeatured: "desc" }, { ratingAvg: "desc" }],
      include: {
        category: { select: { name: true, slug: true } },
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
        owner: { select: { name: true, isVerified: true } },
      },
    }),
  ]);

  const categories = rawCategories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    imageUrl: c.imageUrl,
    subcategories: JSON.parse(c.subcategories || "[]") as string[],
    productCount: c._count.products,
  }));

  const products: ProductCardData[] = approvedProducts.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    dailyPrice: p.dailyPrice,
    city: p.city,
    state: p.state,
    ratingAvg: p.ratingAvg,
    ratingCount: p.ratingCount,
    status: p.status,
    deliveryOptions: p.deliveryOptions,
    category: p.category,
    images: p.images,
    owner: p.owner,
  }));

  const featuredProducts = products.slice(0, 8);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=1800&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-950/90 to-emerald-950/75" />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                Don&apos;t Buy It. Just Rent It.
              </div>

              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Rent What You Need.{" "}
                <span className="text-emerald-400">Earn From What You Own.</span>
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Discover thousands of rental products near you. From cameras and
                cars to furniture and construction equipment, find everything you
                need in one place.
              </p>

              <HeroSearchBar />

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  href="/explore"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
                >
                  Explore Rentals
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/list-item"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/10"
                >
                  Start Earning – List Your Item
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap gap-6 text-xs text-slate-300">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  Verified Owners &amp; Renters
                </span>
                <span className="flex items-center gap-1.5">
                  <Zap className="h-4 w-4 text-emerald-400" />
                  Instant Availability &amp; Pricing
                </span>
              </div>
            </div>

            {/* Product Collage */}
            <div className="hidden gap-3 lg:col-span-4 lg:grid lg:grid-cols-2">
              <div className="space-y-3">
                <img
                  src="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500&q=80"
                  alt="Cinema Camera"
                  className="h-44 w-full rounded-2xl object-cover shadow-xl ring-1 ring-white/10"
                />
                <img
                  src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500&q=80"
                  alt="Designer Sofa"
                  className="h-36 w-full rounded-2xl object-cover shadow-xl ring-1 ring-white/10"
                />
              </div>
              <div className="mt-6 space-y-3">
                <img
                  src="https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=500&q=80"
                  alt="Electric Vehicle"
                  className="h-36 w-full rounded-2xl object-cover shadow-xl ring-1 ring-white/10"
                />
                <img
                  src="https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=500&q=80"
                  alt="Construction Excavator"
                  className="h-44 w-full rounded-2xl object-cover shadow-xl ring-1 ring-white/10"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <CategoriesSection categories={categories} />

      {/* Featured Rentals */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
              Top Rated Gear &amp; Assets
            </span>
            <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
              Featured Rentals
            </h2>
          </div>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
          >
            Explore all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Popular Near You */}
      <PopularNearYouSection products={products} />

      {/* How It Works & Become a Rental Partner */}
      <HowItWorksAndPartner />

      {/* Testimonials */}
      <TestimonialsSection />
    </div>
  );
}
