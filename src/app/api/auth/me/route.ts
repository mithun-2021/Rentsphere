import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  const addresses = await prisma.address.findMany({
    where: { userId: user.id },
    orderBy: { isDefault: "desc" },
  });

  const unreadNotifications = await prisma.notification.count({
    where: { userId: user.id, isRead: false },
  });

  return NextResponse.json({ user, addresses, unreadNotifications });
}

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();

    if (body.newAddress) {
      const a = body.newAddress;
      const created = await prisma.address.create({
        data: {
          userId: user.id,
          label: String(a.label || "Home"),
          street: String(a.street || ""),
          city: String(a.city || ""),
          state: String(a.state || ""),
          postalCode: String(a.postalCode || ""),
          isDefault: Boolean(a.isDefault),
        },
      });
      return NextResponse.json({ address: created });
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        name: body.name !== undefined ? String(body.name).trim() : undefined,
        phone: body.phone !== undefined ? String(body.phone).trim() : undefined,
        city: body.city !== undefined ? String(body.city).trim() : undefined,
        bio: body.bio !== undefined ? String(body.bio).trim() : undefined,
        avatarUrl: body.avatarUrl !== undefined ? String(body.avatarUrl).trim() : undefined,
        phoneVerified: body.verifyPhone ? true : undefined,
        isVerified: body.requestVerification ? true : undefined,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        avatarUrl: true,
        bio: true,
        city: true,
        isVerified: true,
        emailVerified: true,
        phoneVerified: true,
      },
    });

    return NextResponse.json({ user: updated });
  } catch (err) {
    console.error("Profile update error:", err);
    return NextResponse.json({ error: "Failed to update profile." }, { status: 500 });
  }
}
