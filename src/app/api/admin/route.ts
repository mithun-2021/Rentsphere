import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const [users, products, bookings, payments, refunds, reports, coupons, settings] =
    await Promise.all([
      prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          city: true,
          isVerified: true,
          isSuspended: true,
          createdAt: true,
          _count: { select: { products: true, bookingsAsRenter: true } },
        },
      }),
      prisma.product.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          category: { select: { name: true } },
          owner: { select: { name: true, email: true } },
          images: { take: 1 },
        },
      }),
      prisma.booking.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          product: { select: { title: true } },
          renter: { select: { name: true, email: true } },
          owner: { select: { name: true, email: true } },
          payment: true,
        },
      }),
      prisma.payment.findMany({
        orderBy: { paidAt: "desc" },
        include: { user: { select: { name: true, email: true } } },
      }),
      prisma.refund.findMany({
        orderBy: { createdAt: "desc" },
        include: { booking: { include: { product: { select: { title: true } } } } },
      }),
      prisma.report.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          reporter: { select: { name: true, email: true } },
          product: { select: { title: true } },
        },
      }),
      prisma.coupon.findMany({ orderBy: { code: "asc" } }),
      prisma.platformSetting.findUnique({ where: { id: "default" } }),
    ]);

  const gmv = payments
    .filter((p) => p.status === "PAID")
    .reduce((acc, p) => acc + p.amount, 0);
  const totalCommission = payments
    .filter((p) => p.status === "PAID")
    .reduce((acc, p) => acc + p.platformCommission, 0);

  return NextResponse.json({
    stats: {
      totalUsers: users.length,
      totalProducts: products.length,
      pendingApprovals: products.filter((p) => p.status === "PENDING").length,
      totalBookings: bookings.length,
      gmv: Number(gmv.toFixed(2)),
      totalCommission: Number(totalCommission.toFixed(2)),
      openReports: reports.filter((r) => r.status === "OPEN").length,
    },
    users,
    products,
    bookings,
    payments,
    refunds,
    reports,
    coupons,
    settings,
  });
}

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const body = await req.json();
  const type = String(body.type || "");

  if (type === "PRODUCT_STATUS") {
    const product = await prisma.product.update({
      where: { id: String(body.id) },
      data: {
        status: String(body.status),
        isFeatured: body.isFeatured !== undefined ? Boolean(body.isFeatured) : undefined,
      },
    });
    await prisma.notification.create({
      data: {
        userId: product.ownerId,
        title: `Listing ${product.status}`,
        body: `Your listing "${product.title}" was marked ${product.status} by admin.`,
        type: "SYSTEM",
        link: "/dashboard/owner",
      },
    });
    return NextResponse.json({ product });
  }

  if (type === "USER_SUSPEND") {
    const target = await prisma.user.update({
      where: { id: String(body.id) },
      data: { isSuspended: Boolean(body.isSuspended) },
    });
    return NextResponse.json({ user: target });
  }

  if (type === "COMMISSION_RATE") {
    const rate = Math.min(0.4, Math.max(0.01, Number(body.commissionRate || 0.1)));
    const settings = await prisma.platformSetting.upsert({
      where: { id: "default" },
      update: { commissionRate: rate },
      create: { id: "default", commissionRate: rate },
    });
    return NextResponse.json({ settings });
  }

  if (type === "REPORT_STATUS") {
    const report = await prisma.report.update({
      where: { id: String(body.id) },
      data: { status: String(body.status) },
    });
    return NextResponse.json({ report });
  }

  if (type === "CREATE_COUPON") {
    const coupon = await prisma.coupon.create({
      data: {
        code: String(body.code || "").toUpperCase().trim(),
        discountPercent: Number(body.discountPercent || 10),
        maxDiscount: Number(body.maxDiscount || 50),
        minSubtotal: Number(body.minSubtotal || 25),
        isActive: true,
      },
    });
    return NextResponse.json({ coupon });
  }

  return NextResponse.json({ error: "Unknown admin action." }, { status: 400 });
}
