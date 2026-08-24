import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const sponsors = await prisma.sponsor.findMany({
    orderBy: [{ tier: "asc" }, { name: "asc" }],
  });
  return NextResponse.json({ sponsors });
}
