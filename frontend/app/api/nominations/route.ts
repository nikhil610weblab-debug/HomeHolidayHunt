import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const nominations = await prisma.nomination.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return NextResponse.json({ nominations });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { address, lat, lng, notes, photoUrl } = body ?? {};

  if (!address) {
    return NextResponse.json({ error: "address is required" }, { status: 400 });
  }

  const nomination = await prisma.nomination.create({
    data: { address, lat, lng, notes, photoUrl },
  });

  return NextResponse.json(
    { nomination, xpAwarded: 50 },
    { status: 201 }
  );
}
