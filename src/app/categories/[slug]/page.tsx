import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { CategoryProductsClient } from "@/components/CategoryProductsClient";

export const dynamic = "force-dynamic";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      products: {
        where: { status: "APPROVED" },
        orderBy: [{ isFeatured: "desc" }, { ratingAvg: "desc" }],
        include: {
          category: { select: { name: true, slug: true } },
          images: { orderBy: { sortOrder: "asc" }, take: 1 },
          owner: { select: { name: true, isVerified: true } },
        },
      },
    },
  });

  if (!category) notFound();

  const subcategories = JSON.parse(category.subcategories || "[]") as string[];

  return (
    <div>
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <img
          src={category.imageUrl}
          alt={category.name}
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/85 to-slate-950/60" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {category.name}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            {category.description}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <CategoryProductsClient
          subcategories={subcategories}
          products={category.products}
        />
      </div>
    </div>
  );
}
