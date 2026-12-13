"use client";

import React, { useState } from "react";
import { ProductCard, ProductCardData } from "./ProductCard";

export function CategoryProductsClient({
  subcategories,
  products,
}: {
  subcategories: string[];
  products: ProductCardData[];
}) {
  const [selectedSub, setSelectedSub] = useState("All");

  const filtered =
    selectedSub === "All"
      ? products
      : products.filter(
          (p: ProductCardData & { subcategory?: string }) =>
            p.subcategory === selectedSub
        );

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedSub("All")}
          className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
            selectedSub === "All"
              ? "bg-slate-900 text-white"
              : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          All ({products.length})
        </button>
        {subcategories.map((sub) => (
          <button
            key={sub}
            onClick={() => setSelectedSub(sub)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              selectedSub === sub
                ? "bg-emerald-600 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {sub}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          No active listings in &ldquo;{selectedSub}&rdquo; yet. Check back soon or{" "}
          <a href="/list-item" className="font-semibold text-emerald-600 underline">
            list your own item
          </a>
          !
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
