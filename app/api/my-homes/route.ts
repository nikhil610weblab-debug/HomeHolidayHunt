import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const ownerId = searchParams.get("ownerId");

  if (!ownerId) {
    return NextResponse.json({ error: "ownerId is required" }, { status: 400 });
  }

  const homes = await prisma.home.findMany({
    where: { ownerId },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ homes });
}
