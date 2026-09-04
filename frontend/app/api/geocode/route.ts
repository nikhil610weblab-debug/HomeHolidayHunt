import { NextRequest, NextResponse } from "next/server";

// Real geocoding via Nominatim (OpenStreetMap's free geocoder) — pairs
// naturally with OSRM since both run on OSM data, so a resolved address and
// its driving route stay consistent with each other.
//
// Nominatim's public demo instance is rate-limited (~1 req/sec) and requires
// a descriptive User-Agent — see https://operations.osmfoundation.org/policies/nominatim/.
// It is NOT for production traffic; self-host Nominatim or use a paid
// provider (Mapbox/Google) before going live, same as the OSRM note.
//
// Falls back to the old deterministic hash-based placement if Nominatim is
// unreachable or rate-limited, so the app still works instead of erroring out.
const NOMINATIM_BASE_URL = process.env.NOMINATIM_BASE_URL || "https://nominatim.openstreetmap.org";
const NOMINATIM_USER_AGENT = process.env.NOMINATIM_USER_AGENT || "HomeHolidayHunt-Demo/1.0";

const BOUNDS = { minLat: 33.6, maxLat: 34.15, minLng: -84.55, maxLng: -84.0 };

function hashString(input: string) {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function fallbackGeocode(address: string) {
  const h = hashString(address.toLowerCase().trim());
  const latFrac = (h % 1000) / 1000;
  const lngFrac = (Math.floor(h / 1000) % 1000) / 1000;
  const lat = BOUNDS.minLat + latFrac * (BOUNDS.maxLat - BOUNDS.minLat);
  const lng = BOUNDS.minLng + lngFrac * (BOUNDS.maxLng - BOUNDS.minLng);

  return NextResponse.json({
    address,
    lat: Number(lat.toFixed(6)),
    lng: Number(lng.toFixed(6)),
    source: "offline-fallback-geocoder",
  });
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const address = searchParams.get("address");

  if (!address) {
    return NextResponse.json({ error: "address query param is required" }, { status: 400 });
  }

  const url = `${NOMINATIM_BASE_URL}/search?q=${encodeURIComponent(
    address
  )}&format=json&limit=1&addressdetails=0`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        // Required by Nominatim's usage policy — identifies the caller.
        "User-Agent": NOMINATIM_USER_AGENT,
        Accept: "application/json",
      },
    });
    clearTimeout(timeout);

    if (!res.ok) throw new Error(`Nominatim responded ${res.status}`);
    const results = await res.json();

    if (!Array.isArray(results) || results.length === 0) {
      return NextResponse.json(
        { error: "Couldn't find that address. Try adding a city and state." },
        { status: 404 }
      );
    }

    const { lat, lon } = results[0];
    return NextResponse.json({
      address,
      lat: Number(parseFloat(lat).toFixed(6)),
      lng: Number(parseFloat(lon).toFixed(6)),
      source: "nominatim",
    });
  } catch {
    return fallbackGeocode(address);
  }
}