import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  const product = await prisma.product.findFirst({
    where: {
      OR: [{ id }, { slug: id }],
    },
    include: {
      category: true,
      images: { orderBy: { sortOrder: "asc" } },
      owner: {
        select: {
          id: true,
          name: true,
          avatarUrl: true,
          bio: true,
          city: true,
          isVerified: true,
          createdAt: true,
        },
      },
      reviews: {
        where: { reviewType: "RENTER_TO_PRODUCT" },
        orderBy: { createdAt: "desc" },
        include: {
          author: {
            select: { id: true, name: true, avatarUrl: true, isVerified: true },
          },
        },
      },
      blockedDates: true,
      bookings: {
        where: { status: { in: ["PENDING", "CONFIRMED", "ACTIVE"] } },
        select: { id: true, startDate: true, endDate: true, status: true },
      },
    },
  });

  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  return NextResponse.json({ product });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  if (existing.ownerId !== user.id && user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();

  // Optional blocked date creation
  if (body.blockStartDate && body.blockEndDate) {
    const blocked = await prisma.blockedDate.create({
      data: {
        productId: existing.id,
        startDate: new Date(body.blockStartDate),
        endDate: new Date(body.blockEndDate),
        reason: String(body.blockReason || "Owner maintenance"),
      },
    });
    return NextResponse.json({ blocked });
  }

  const updated = await prisma.product.update({
    where: { id: existing.id },
    data: {
      title: body.title !== undefined ? String(body.title) : undefined,
      description: body.description !== undefined ? String(body.description) : undefined,
      dailyPrice: body.dailyPrice !== undefined ? Number(body.dailyPrice) : undefined,
      weeklyPrice: body.weeklyPrice !== undefined ? Number(body.weeklyPrice) : undefined,
      monthlyPrice: body.monthlyPrice !== undefined ? Number(body.monthlyPrice) : undefined,
      securityDeposit: body.securityDeposit !== undefined ? Number(body.securityDeposit) : undefined,
      status:
        user.role === "ADMIN" && body.status
          ? String(body.status)
          : body.status === "PAUSED" || body.status === "APPROVED"
          ? existing.status === "PENDING"
            ? undefined
            : String(body.status)
          : undefined,
      isFeatured:
        user.role === "ADMIN" && body.isFeatured !== undefined
          ? Boolean(body.isFeatured)
          : undefined,
    },
  });

  return NextResponse.json({ product: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  if (existing.ownerId !== user.id && user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
