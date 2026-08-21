import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const homeId = searchParams.get("homeId");

  if (!homeId) {
    return NextResponse.json({ error: "homeId is required" }, { status: 400 });
  }

  const messages = await prisma.message.findMany({
    where: { homeId },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ messages });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { homeId, body: text, authorName, rating } = body ?? {};

  if (!homeId || !text) {
    return NextResponse.json({ error: "homeId and body are required" }, { status: 400 });
  }

  const message = await prisma.message.create({
    data: { homeId, body: text, authorName: authorName || "Guest", rating },
  });

  if (typeof rating === "number") {
    const agg = await prisma.message.aggregate({
      where: { homeId, rating: { not: null } },
      _avg: { rating: true },
      _count: { rating: true },
    });
    await prisma.home.update({
      where: { id: homeId },
      data: {
        ratingAvg: agg._avg.rating ?? 0,
        ratingCount: agg._count.rating,
      },
    });
  }

  return NextResponse.json({ message }, { status: 201 });
}
