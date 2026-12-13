import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateRentalPricing } from "@/lib/pricing";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const productId = String(body.productId || "");
    const startDate = new Date(body.startDate);
    const endDate = new Date(body.endDate);
    const couponCode = body.couponCode ? String(body.couponCode).trim().toUpperCase() : null;

    if (!productId || isNaN(startDate.getTime()) || isNaN(endDate.getTime()) || endDate <= startDate) {
      return NextResponse.json(
        { error: "Valid productId, startDate, and endDate (after startDate) are required." },
        { status: 400 }
      );
    }

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product || product.status !== "APPROVED") {
      return NextResponse.json({ error: "Product unavailable." }, { status: 404 });
    }

    const overlappingBookings = await prisma.booking.count({
      where: {
        productId,
        status: { in: ["PENDING", "CONFIRMED", "ACTIVE"] },
        AND: [{ startDate: { lt: endDate } }, { endDate: { gt: startDate } }],
      },
    });

    const overlappingBlocked = await prisma.blockedDate.count({
      where: {
        productId,
        AND: [{ startDate: { lt: endDate } }, { endDate: { gt: startDate } }],
      },
    });

    const isAvailable = overlappingBookings === 0 && overlappingBlocked === 0;

    let discountPercent = 0;
    let maxDiscount = 0;
    let couponValid = false;
    let couponMessage = "";

    const settings = await prisma.platformSetting.findUnique({ where: { id: "default" } });
    const commissionRate = settings?.commissionRate ?? 0.1;

    const basePricing = calculateRentalPricing({
      startDate,
      endDate,
      dailyPrice: product.dailyPrice,
      weeklyPrice: product.weeklyPrice,
      monthlyPrice: product.monthlyPrice,
      securityDeposit: product.securityDeposit,
      commissionRate,
    });

    if (couponCode) {
      const coupon = await prisma.coupon.findUnique({ where: { code: couponCode } });
      if (!coupon || !coupon.isActive) {
        couponMessage = "Invalid or expired coupon code.";
      } else if (basePricing.subtotal < coupon.minSubtotal) {
        couponMessage = `Minimum rental subtotal of $${coupon.minSubtotal} required for ${couponCode}.`;
      } else {
        discountPercent = coupon.discountPercent;
        maxDiscount = coupon.maxDiscount;
        couponValid = true;
        couponMessage = `${coupon.discountPercent}% discount applied!`;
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

    return NextResponse.json({
      isAvailable,
      pricing,
      couponValid,
      couponMessage,
    });
  } catch (err) {
    console.error("Availability error:", err);
    return NextResponse.json({ error: "Failed to check availability." }, { status: 500 });
  }
}
