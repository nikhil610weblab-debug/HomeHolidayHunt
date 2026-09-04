import { NextRequest, NextResponse } from "next/server";

// Reverse geocoding via Nominatim — coords -> city name, used to
// city-target the sponsor bar without requiring an account or address entry.
const NOMINATIM_BASE_URL = process.env.NOMINATIM_BASE_URL || "https://nominatim.openstreetmap.org";
const NOMINATIM_USER_AGENT = process.env.NOMINATIM_USER_AGENT || "HomeHolidayHunt-Demo/1.0";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lat = searchParams.get("lat");
  const lng = searchParams.get("lng");

  if (!lat || !lng) {
    return NextResponse.json({ error: "lat and lng query params are required" }, { status: 400 });
  }

  const url = `${NOMINATIM_BASE_URL}/reverse?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(
    lng
  )}&format=json&zoom=10`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": NOMINATIM_USER_AGENT, Accept: "application/json" },
    });
    clearTimeout(timeout);

    if (!res.ok) throw new Error(`Nominatim responded ${res.status}`);
    const data = await res.json();
    const city =
      data?.address?.city || data?.address?.town || data?.address?.village || data?.address?.county || null;

    return NextResponse.json({ city });
  } catch {
    // Sponsor targeting is best-effort — no city just means the visitor
    // sees general sponsors instead of an error.
    return NextResponse.json({ city: null });
  }
}