import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { slugify } from "@/lib/format";

export async function GET() {
  const categories = await prisma.category.findMany({
    orderBy: { displayOrder: "asc" },
    include: {
      _count: {
        select: { products: { where: { status: "APPROVED" } } },
      },
    },
  });

  const formatted = categories.map((c) => ({
    ...c,
    subcategories: JSON.parse(c.subcategories || "[]") as string[],
    productCount: c._count.products,
  }));

  return NextResponse.json({ categories: formatted });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json({ error: "Category name is required." }, { status: 400 });
    }
    const slug = slugify(name);
    const created = await prisma.category.create({
      data: {
        name,
        slug,
        description: String(body.description || ""),
        imageUrl: String(
          body.imageUrl ||
            "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=900&q=80"
        ),
        iconName: String(body.iconName || "Package"),
        subcategories: JSON.stringify(Array.isArray(body.subcategories) ? body.subcategories : []),
        displayOrder: Number(body.displayOrder || 99),
      },
    });
    return NextResponse.json({ category: created }, { status: 201 });
  } catch (err) {
    console.error("Create category error:", err);
    return NextResponse.json({ error: "Failed to create category." }, { status: 500 });
  }
}
