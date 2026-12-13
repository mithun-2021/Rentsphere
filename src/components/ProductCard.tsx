"use client";

import React from "react";
import Link from "next/link";
import { Heart, MapPin, ShieldCheck, Star } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { formatCurrency } from "@/lib/format";

export interface ProductCardData {
  id: string;
  slug: string;
  title: string;
  dailyPrice: number;
  city: string;
  state: string;
  ratingAvg: number;
  ratingCount: number;
  status: string;
  deliveryOptions: string;
  category: { name: string; slug: string };
  images: { url: string; alt?: string | null }[];
  owner: { name: string; isVerified: boolean };
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const { wishlistIds, toggleWishlist } = useAuth();
  const isSaved = wishlistIds.includes(product.id);
  const coverUrl =
    product.images[0]?.url ||
    "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&q=80";

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <Link href={`/products/${product.slug}`}>
          <img
            src={coverUrl}
            alt={product.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-slate-800 shadow-sm backdrop-blur">
            {product.category.name}
          </span>
        </div>
        <button
          onClick={() => toggleWishlist(product.id)}
          aria-label="Toggle Wishlist"
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full shadow-sm transition ${
            isSaved
              ? "bg-rose-500 text-white"
              : "bg-white/95 text-slate-700 hover:text-rose-500"
          }`}
        >
          <Heart className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} />
        </button>
        <div className="absolute bottom-3 left-3">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/95 px-2.5 py-0.5 text-[11px] font-semibold text-white">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-200" />
            Available Now
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1 truncate">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            {product.city}, {product.state}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-slate-800">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {product.ratingAvg > 0 ? product.ratingAvg.toFixed(1) : "New"}
            {product.ratingCount > 0 && (
              <span className="font-normal text-slate-400">({product.ratingCount})</span>
            )}
          </span>
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="mt-2 line-clamp-1 text-base font-bold text-slate-900 transition-colors group-hover:text-emerald-600"
        >
          {product.title}
        </Link>

        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
          <span>By {product.owner.name}</span>
          {product.owner.isVerified && (
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          )}
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3.5 mt-4">
          <div>
            <span className="text-lg font-extrabold text-slate-900">
              {formatCurrency(product.dailyPrice)}
            </span>
            <span className="text-xs font-medium text-slate-500"> / day</span>
          </div>
          <Link
            href={`/products/${product.slug}`}
            className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-600"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}
