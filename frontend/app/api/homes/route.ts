import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const city = searchParams.get("city");

  const homes = await prisma.home.findMany({
    where: {
      isActive: true,
      ...(city ? { city: { contains: city } } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({ homes });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { address, city, state, lat, lng, title, description, photoUrl } = body ?? {};

  if (!address || !city || !state || typeof lat !== "number" || typeof lng !== "number") {
    return NextResponse.json(
      { error: "address, city, state, lat and lng are required" },
      { status: 400 }
    );
  }

  const slug = `${address}-${city}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const home = await prisma.home.create({
    data: { address, city, state, lat, lng, title, description, photoUrl, slug },
  });

  return NextResponse.json({ home }, { status: 201 });
}
