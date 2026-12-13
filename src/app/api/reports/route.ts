import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to submit a report." }, { status: 401 });
  }

  const body = await req.json();
  const reason = String(body.reason || "").trim();
  const details = String(body.details || "").trim();

  if (!reason || !details) {
    return NextResponse.json(
      { error: "Reason and details are required." },
      { status: 400 }
    );
  }

  const report = await prisma.report.create({
    data: {
      reporterId: user.id,
      productId: body.productId ? String(body.productId) : null,
      bookingId: body.bookingId ? String(body.bookingId) : null,
      reason,
      details,
    },
  });

  return NextResponse.json({ report }, { status: 201 });
}
