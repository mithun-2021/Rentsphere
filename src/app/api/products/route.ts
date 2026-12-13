import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { slugify } from "@/lib/format";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() || "";
  const categorySlug = searchParams.get("category")?.trim() || "";
  const subcategory = searchParams.get("subcategory")?.trim() || "";
  const city = searchParams.get("city")?.trim() || "";
  const minPrice = Number(searchParams.get("minPrice") || 0);
  const maxPrice = Number(searchParams.get("maxPrice") || 0);
  const minRating = Number(searchParams.get("minRating") || 0);
  const delivery = searchParams.get("delivery")?.trim() || "";
  const sort = searchParams.get("sort")?.trim() || "featured";
  const startDateStr = searchParams.get("startDate");
  const endDateStr = searchParams.get("endDate");
  const ownerId = searchParams.get("ownerId")?.trim() || "";

  const where: Record<string, unknown> = {};

  if (!ownerId) {
    where.status = "APPROVED";
  } else {
    where.ownerId = ownerId;
  }

  if (q) {
    where.OR = [
      { title: { contains: q } },
      { description: { contains: q } },
      { subcategory: { contains: q } },
      { city: { contains: q } },
    ];
  }

  if (categorySlug) {
    where.category = { slug: categorySlug };
  }

  if (subcategory) {
    where.subcategory = subcategory;
  }

  if (city && city !== "All Cities") {
    where.city = { contains: city };
  }

  if (minPrice > 0 || maxPrice > 0) {
    const priceFilter: Record<string, number> = {};
    if (minPrice > 0) priceFilter.gte = minPrice;
    if (maxPrice > 0) priceFilter.lte = maxPrice;
    where.dailyPrice = priceFilter;
  }

  if (minRating > 0) {
    where.ratingAvg = { gte: minRating };
  }

  if (delivery && delivery !== "ALL") {
    if (delivery === "PICKUP") {
      where.deliveryOptions = { in: ["PICKUP", "BOTH"] };
    } else if (delivery === "DELIVERY") {
      where.deliveryOptions = { in: ["DELIVERY", "BOTH"] };
    }
  }

  if (startDateStr && endDateStr) {
    const startDate = new Date(startDateStr);
    const endDate = new Date(endDateStr);
    if (!isNaN(startDate.getTime()) && !isNaN(endDate.getTime())) {
      where.AND = [
        {
          bookings: {
            none: {
              status: { in: ["PENDING", "CONFIRMED", "ACTIVE"] },
              AND: [
                { startDate: { lt: endDate } },
                { endDate: { gt: startDate } },
              ],
            },
          },
        },
        {
          blockedDates: {
            none: {
              AND: [
                { startDate: { lt: endDate } },
                { endDate: { gt: startDate } },
              ],
            },
          },
        },
      ];
    }
  }

  let orderBy: Record<string, string> = { isFeatured: "desc" };
  if (sort === "price_asc") orderBy = { dailyPrice: "asc" };
  else if (sort === "price_desc") orderBy = { dailyPrice: "desc" };
  else if (sort === "rating") orderBy = { ratingAvg: "desc" };
  else if (sort === "newest") orderBy = { createdAt: "desc" };
  else if (sort === "popular") orderBy = { ratingCount: "desc" };

  const products = await prisma.product.findMany({
    where,
    orderBy,
    include: {
      category: { select: { id: true, name: true, slug: true } },
      images: { orderBy: { sortOrder: "asc" } },
      owner: {
        select: { id: true, name: true, avatarUrl: true, isVerified: true, city: true },
      },
    },
  });

  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in to list an item." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const title = String(body.title || "").trim();
    const categoryId = String(body.categoryId || "").trim();
    const subcategory = String(body.subcategory || "").trim();
    const description = String(body.description || "").trim();
    const dailyPrice = Number(body.dailyPrice || 0);

    if (!title || !categoryId || !description || dailyPrice <= 0) {
      return NextResponse.json(
        { error: "Title, category, description, and a valid daily price are required." },
        { status: 400 }
      );
    }

    const baseSlug = slugify(title);
    const uniqueSlug = `${baseSlug}-${Date.now().toString(36)}`;

    const imageUrls: string[] = Array.isArray(body.images) && body.images.length > 0
      ? body.images.filter((u: unknown) => typeof u === "string" && u.trim().length > 0)
      : ["https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=1000&q=80"];

    const city = String(body.city || user.city || "San Francisco").trim();
    const cityCoords: Record<string, [number, number]> = {
      "San Francisco": [37.7749, -122.4194],
      "New York": [40.7128, -74.006],
      Austin: [30.2672, -97.7431],
      "Los Angeles": [34.0522, -118.2437],
      Seattle: [47.6062, -122.3321],
      Chicago: [41.8781, -87.6298],
    };
    const coords = cityCoords[city] || [37.7749, -122.4194];

    const product = await prisma.product.create({
      data: {
        ownerId: user.id,
        categoryId,
        subcategory: subcategory || "General",
        title,
        slug: uniqueSlug,
        description,
        hourlyPrice: body.hourlyPrice ? Number(body.hourlyPrice) : null,
        dailyPrice,
        weeklyPrice: body.weeklyPrice ? Number(body.weeklyPrice) : null,
        monthlyPrice: body.monthlyPrice ? Number(body.monthlyPrice) : null,
        securityDeposit: Number(body.securityDeposit || 0),
        city,
        state: String(body.state || "CA"),
        address: String(body.address || `${city} Metro`),
        latitude: Number(body.latitude || coords[0]),
        longitude: Number(body.longitude || coords[1]),
        deliveryOptions: String(body.deliveryOptions || "BOTH"),
        rentalConditions: body.rentalConditions ? String(body.rentalConditions) : null,
        status: "PENDING",
        images: {
          create: imageUrls.map((url, idx) => ({
            url,
            alt: title,
            sortOrder: idx,
          })),
        },
      },
      include: {
        images: true,
        category: true,
      },
    });

    await prisma.notification.create({
      data: {
        userId: user.id,
        title: "Listing Submitted for Review",
        body: `Your listing "${product.title}" has been submitted and is pending admin approval.`,
        type: "SYSTEM",
        link: "/dashboard/owner",
      },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    console.error("Create product error:", err);
    return NextResponse.json({ error: "Failed to create listing." }, { status: 500 });
  }
}
