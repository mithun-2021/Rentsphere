import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const messages = await prisma.message.findMany({
    where: {
      OR: [{ senderId: user.id }, { receiverId: user.id }],
    },
    orderBy: { createdAt: "desc" },
    include: {
      sender: { select: { id: true, name: true, avatarUrl: true } },
      receiver: { select: { id: true, name: true, avatarUrl: true } },
      product: { select: { id: true, title: true, slug: true } },
    },
  });

  return NextResponse.json({ messages });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const receiverId = String(body.receiverId || "");
  const content = String(body.content || "").trim();
  const productId = body.productId ? String(body.productId) : null;
  const bookingId = body.bookingId ? String(body.bookingId) : null;

  if (!receiverId || !content) {
    return NextResponse.json(
      { error: "Recipient and message content are required." },
      { status: 400 }
    );
  }

  const msg = await prisma.message.create({
    data: {
      senderId: user.id,
      receiverId,
      productId,
      bookingId,
      content,
    },
    include: {
      sender: { select: { id: true, name: true, avatarUrl: true } },
      receiver: { select: { id: true, name: true, avatarUrl: true } },
      product: { select: { id: true, title: true, slug: true } },
    },
  });

  await prisma.notification.create({
    data: {
      userId: receiverId,
      title: `New message from ${user.name}`,
      body: content.slice(0, 120),
      type: "MESSAGE",
      link: "/dashboard/renter",
    },
  });

  return NextResponse.json({ message: msg }, { status: 201 });
}
