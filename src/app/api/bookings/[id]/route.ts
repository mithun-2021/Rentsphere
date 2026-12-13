import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      product: { select: { title: true } },
      payment: true,
    },
  });

  if (!booking) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  const isOwner = booking.ownerId === user.id;
  const isRenter = booking.renterId === user.id;
  const isAdmin = user.role === "ADMIN";

  if (!isOwner && !isRenter && !isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const action = String(body.action || "");

  if (action === "ACCEPT" && (isOwner || isAdmin)) {
    const updated = await prisma.booking.update({
      where: { id },
      data: { status: "CONFIRMED", pickupStatus: "READY" },
    });
    await prisma.notification.create({
      data: {
        userId: booking.renterId,
        title: "Booking Confirmed!",
        body: `Your rental for "${booking.product.title}" has been confirmed by the owner.`,
        type: "BOOKING",
        link: "/dashboard/renter",
      },
    });
    return NextResponse.json({ booking: updated });
  }

  if (action === "REJECT" && (isOwner || isAdmin)) {
    const updated = await prisma.$transaction(async (tx) => {
      const b = await tx.booking.update({
        where: { id },
        data: {
          status: "REJECTED",
          cancellationReason: String(body.reason || "Declined by owner"),
        },
      });
      if (booking.payment) {
        await tx.payment.update({
          where: { id: booking.payment.id },
          data: { status: "REFUNDED" },
        });
        await tx.refund.create({
          data: {
            paymentId: booking.payment.id,
            bookingId: booking.id,
            amount: booking.payment.amount,
            reason: "Owner declined booking request",
            status: "PROCESSED",
            processedAt: new Date(),
          },
        });
      }
      await tx.notification.create({
        data: {
          userId: booking.renterId,
          title: "Booking Declined & Refunded",
          body: `Your request for "${booking.product.title}" was declined. A full refund has been initiated.`,
          type: "PAYMENT",
          link: "/dashboard/renter",
        },
      });
      return b;
    });
    return NextResponse.json({ booking: updated });
  }

  if (action === "MARK_PICKED_UP" && (isOwner || isAdmin)) {
    const updated = await prisma.booking.update({
      where: { id },
      data: { status: "ACTIVE", pickupStatus: "PICKED_UP" },
    });
    return NextResponse.json({ booking: updated });
  }

  if (action === "MARK_RETURNED" && (isOwner || isAdmin)) {
    const updated = await prisma.booking.update({
      where: { id },
      data: {
        status: "COMPLETED",
        returnStatus: "INSPECTED",
      },
    });
    await prisma.notification.create({
      data: {
        userId: booking.renterId,
        title: "Rental Completed",
        body: `Your return of "${booking.product.title}" was inspected. Security deposit release is complete!`,
        type: "BOOKING",
        link: "/dashboard/renter",
      },
    });
    return NextResponse.json({ booking: updated });
  }

  if (action === "CANCEL" && (isRenter || isOwner || isAdmin)) {
    if (booking.status === "COMPLETED" || booking.status === "CANCELLED") {
      return NextResponse.json({ error: "Booking cannot be cancelled." }, { status: 400 });
    }
    const updated = await prisma.$transaction(async (tx) => {
      const b = await tx.booking.update({
        where: { id },
        data: {
          status: "CANCELLED",
          cancellationReason: String(body.reason || "Cancelled by user"),
        },
      });
      if (booking.payment) {
        await tx.payment.update({
          where: { id: booking.payment.id },
          data: { status: "REFUNDED" },
        });
        await tx.refund.create({
          data: {
            paymentId: booking.payment.id,
            bookingId: booking.id,
            amount: booking.payment.amount,
            reason: String(body.reason || "Booking cancelled"),
            status: "PROCESSED",
            processedAt: new Date(),
          },
        });
      }
      const notifyTarget = isRenter ? booking.ownerId : booking.renterId;
      await tx.notification.create({
        data: {
          userId: notifyTarget,
          title: "Booking Cancelled",
          body: `Booking for "${booking.product.title}" was cancelled and refunded.`,
          type: "BOOKING",
          link: isRenter ? "/dashboard/owner" : "/dashboard/renter",
        },
      });
      return b;
    });
    return NextResponse.json({ booking: updated });
  }

  return NextResponse.json({ error: "Invalid booking action." }, { status: 400 });
}
