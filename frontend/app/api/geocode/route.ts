import { NextRequest, NextResponse } from "next/server";

// Deterministic, offline pseudo-geocoder: hashes the address into a stable
// lat/lng inside the Atlanta metro bounding box used by the demo map.
// Swap this for a real provider (Mapbox/Google) by setting GEOCODE_API_KEY.
const BOUNDS = { minLat: 33.6, maxLat: 34.15, minLng: -84.55, maxLng: -84.0 };

function hashString(input: string) {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const address = searchParams.get("address");

  if (!address) {
    return NextResponse.json({ error: "address query param is required" }, { status: 400 });
  }

  const h = hashString(address.toLowerCase().trim());
  const latFrac = (h % 1000) / 1000;
  const lngFrac = (Math.floor(h / 1000) % 1000) / 1000;

  const lat = BOUNDS.minLat + latFrac * (BOUNDS.maxLat - BOUNDS.minLat);
  const lng = BOUNDS.minLng + lngFrac * (BOUNDS.maxLng - BOUNDS.minLng);

  return NextResponse.json({
    address,
    lat: Number(lat.toFixed(6)),
    lng: Number(lng.toFixed(6)),
    source: "offline-demo-geocoder",
  });
}
