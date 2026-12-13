import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { calculateRentalPricing } from "@/lib/pricing";

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const role = searchParams.get("role") || "renter"; // renter | owner

  const where = role === "owner" ? { ownerId: user.id } : { renterId: user.id };

  const bookings = await prisma.booking.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      product: {
        include: {
          images: { orderBy: { sortOrder: "asc" }, take: 1 },
          category: { select: { name: true, slug: true } },
        },
      },
      renter: { select: { id: true, name: true, email: true, avatarUrl: true, isVerified: true } },
      owner: { select: { id: true, name: true, email: true, avatarUrl: true, isVerified: true } },
      payment: true,
      refunds: true,
      reviews: true,
    },
  });

  return NextResponse.json({ bookings });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in to book a rental." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const productId = String(body.productId || "");
    const startDate = new Date(body.startDate);
    const endDate = new Date(body.endDate);
    const deliveryMethod = String(body.deliveryMethod || "PICKUP");
    const deliveryAddress = body.deliveryAddress ? String(body.deliveryAddress) : null;
    const couponCode = body.couponCode ? String(body.couponCode).trim().toUpperCase() : null;
    const paymentMethod = String(body.paymentMethod || "CARD"); // UPI | CARD | NET_BANKING | WALLET
    const gateway = String(body.gateway || (paymentMethod === "UPI" ? "RAZORPAY" : "STRIPE"));

    if (!productId || isNaN(startDate.getTime()) || isNaN(endDate.getTime()) || endDate <= startDate) {
      return NextResponse.json(
        { error: "Invalid rental dates selected." },
        { status: 400 }
      );
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { owner: { select: { id: true, name: true } } },
    });

    if (!product || product.status !== "APPROVED") {
      return NextResponse.json({ error: "Product is not available for rent." }, { status: 404 });
    }

    if (product.ownerId === user.id) {
      return NextResponse.json(
        { error: "You cannot book your own listing." },
        { status: 400 }
      );
    }

    const settings = await prisma.platformSetting.findUnique({ where: { id: "default" } });
    const commissionRate = settings?.commissionRate ?? 0.1;

    let discountPercent = 0;
    let maxDiscount = 0;
    let appliedCoupon: string | null = null;

    if (couponCode) {
      const coupon = await prisma.coupon.findUnique({ where: { code: couponCode } });
      if (coupon && coupon.isActive) {
        const pre = calculateRentalPricing({
          startDate,
          endDate,
          dailyPrice: product.dailyPrice,
          weeklyPrice: product.weeklyPrice,
          monthlyPrice: product.monthlyPrice,
          securityDeposit: product.securityDeposit,
          commissionRate,
        });
        if (pre.subtotal >= coupon.minSubtotal) {
          discountPercent = coupon.discountPercent;
          maxDiscount = coupon.maxDiscount;
          appliedCoupon = coupon.code;
        }
      }
    }

    const pricing = calculateRentalPricing({
      startDate,
      endDate,
      dailyPrice: product.dailyPrice,
      weeklyPrice: product.weeklyPrice,
      monthlyPrice: product.monthlyPrice,
      securityDeposit: product.securityDeposit,
      commissionRate,
      discountPercent,
      maxDiscount,
    });

    const result = await prisma.$transaction(async (tx) => {
      const overlapBooking = await tx.booking.count({
        where: {
          productId,
          status: { in: ["PENDING", "CONFIRMED", "ACTIVE"] },
          AND: [{ startDate: { lt: endDate } }, { endDate: { gt: startDate } }],
        },
      });

      const overlapBlocked = await tx.blockedDate.count({
        where: {
          productId,
          AND: [{ startDate: { lt: endDate } }, { endDate: { gt: startDate } }],
        },
      });

      if (overlapBooking > 0 || overlapBlocked > 0) {
        throw new Error("DATES_UNAVAILABLE");
      }

      const booking = await tx.booking.create({
        data: {
          productId,
          renterId: user.id,
          ownerId: product.ownerId,
          startDate,
          endDate,
          durationDays: pricing.durationDays,
          unitRate: pricing.effectiveDailyRate,
          subtotal: pricing.subtotal,
          securityDeposit: pricing.securityDeposit,
          discountAmount: pricing.discountAmount,
          platformFee: pricing.platformFee,
          ownerPayout: pricing.ownerPayout,
          totalAmount: pricing.totalAmount,
          couponCode: appliedCoupon,
          deliveryMethod,
          deliveryAddress,
          status: "PENDING",
        },
      });

      const txnRef = `TXN-${gateway.slice(0, 3)}-${Date.now().toString(36).toUpperCase()}`;
      const receiptNumber = `RCPT-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`;

      const payment = await tx.payment.create({
        data: {
          bookingId: booking.id,
          userId: user.id,
          amount: pricing.totalAmount,
          securityDeposit: pricing.securityDeposit,
          platformCommission: pricing.platformFee,
          ownerEarnings: pricing.ownerPayout,
          method: paymentMethod,
          gateway,
          transactionRef: txnRef,
          status: "PAID",
          receiptNumber,
        },
      });

      await tx.notification.createMany({
        data: [
          {
            userId: product.ownerId,
            title: "New Booking Request",
            body: `${user.name} requested "${product.title}" for ${pricing.durationDays} day(s). Total payout: $${pricing.ownerPayout}.`,
            type: "BOOKING",
            link: "/dashboard/owner",
          },
          {
            userId: user.id,
            title: "Booking Request & Payment Received",
            body: `Your booking for "${product.title}" (${receiptNumber}) is awaiting owner confirmation.`,
            type: "PAYMENT",
            link: "/dashboard/renter",
          },
        ],
      });

      return { booking, payment };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "DATES_UNAVAILABLE") {
      return NextResponse.json(
        { error: "Selected dates overlap with an existing reservation or blocked period." },
        { status: 409 }
      );
    }
    console.error("Create booking error:", err);
    return NextResponse.json({ error: "Failed to create booking." }, { status: 500 });
  }
}
