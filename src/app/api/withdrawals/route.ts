import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const withdrawals = await prisma.withdrawal.findMany({
    where: { ownerId: user.id },
    orderBy: { createdAt: "desc" },
  });

  const earningsAgg = await prisma.booking.aggregate({
    where: {
      ownerId: user.id,
      status: { in: ["CONFIRMED", "ACTIVE", "COMPLETED"] },
    },
    _sum: { ownerPayout: true },
  });

  const withdrawnAgg = await prisma.withdrawal.aggregate({
    where: { ownerId: user.id, status: { in: ["PENDING", "PROCESSED"] } },
    _sum: { amount: true },
  });

  const totalEarned = earningsAgg._sum.ownerPayout || 0;
  const totalWithdrawn = withdrawnAgg._sum.amount || 0;
  const availableBalance = Math.max(0, Number((totalEarned - totalWithdrawn).toFixed(2)));

  return NextResponse.json({ withdrawals, totalEarned, totalWithdrawn, availableBalance });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const amount = Number(body.amount || 0);
  const method = String(body.method || "Bank Transfer");
  const accountSummary = String(body.accountSummary || "Primary Payout Account");

  if (amount <= 0) {
    return NextResponse.json({ error: "Enter a valid withdrawal amount." }, { status: 400 });
  }

  const earningsAgg = await prisma.booking.aggregate({
    where: {
      ownerId: user.id,
      status: { in: ["CONFIRMED", "ACTIVE", "COMPLETED"] },
    },
    _sum: { ownerPayout: true },
  });

  const withdrawnAgg = await prisma.withdrawal.aggregate({
    where: { ownerId: user.id, status: { in: ["PENDING", "PROCESSED"] } },
    _sum: { amount: true },
  });

  const available = (earningsAgg._sum.ownerPayout || 0) - (withdrawnAgg._sum.amount || 0);
  if (amount > available + 0.01) {
    return NextResponse.json(
      { error: `Insufficient available balance ($${available.toFixed(2)}).` },
      { status: 400 }
    );
  }

  const withdrawal = await prisma.withdrawal.create({
    data: {
      ownerId: user.id,
      amount,
      method,
      accountSummary,
      status: "PENDING",
    },
  });

  return NextResponse.json({ withdrawal }, { status: 201 });
}
