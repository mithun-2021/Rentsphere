import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const bookingId = String(body.bookingId || "");
    const rating = Math.min(5, Math.max(1, Number(body.rating || 5)));
    const comment = String(body.comment || "").trim();

    if (!bookingId || !comment) {
      return NextResponse.json(
        { error: "Booking ID and review comment are required." },
        { status: 400 }
      );
    }

    const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    const isRenter = booking.renterId === user.id;
    const isOwner = booking.ownerId === user.id;
    if (!isRenter && !isOwner) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const reviewType = isRenter ? "RENTER_TO_PRODUCT" : "OWNER_TO_RENTER";
    const targetUserId = isRenter ? booking.ownerId : booking.renterId;

    const existing = await prisma.review.findFirst({
      where: { bookingId, authorId: user.id, reviewType },
    });
    if (existing) {
      return NextResponse.json(
        { error: "You have already reviewed this booking." },
        { status: 409 }
      );
    }

    const review = await prisma.review.create({
      data: {
        bookingId,
        productId: booking.productId,
        authorId: user.id,
        targetUserId,
        rating,
        comment,
        reviewType,
        isVerifiedBooking: true,
      },
    });

    if (reviewType === "RENTER_TO_PRODUCT") {
      const stats = await prisma.review.aggregate({
        where: { productId: booking.productId, reviewType: "RENTER_TO_PRODUCT" },
        _avg: { rating: true },
        _count: { rating: true },
      });
      await prisma.product.update({
        where: { id: booking.productId },
        data: {
          ratingAvg: Number((stats._avg.rating || rating).toFixed(2)),
          ratingCount: stats._count.rating,
        },
      });
    }

    return NextResponse.json({ review }, { status: 201 });
  } catch (err) {
    console.error("Review error:", err);
    return NextResponse.json({ error: "Failed to submit review." }, { status: 500 });
  }
}
