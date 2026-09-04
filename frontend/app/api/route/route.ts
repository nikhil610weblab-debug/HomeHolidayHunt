import { NextRequest, NextResponse } from "next/server";

// Real, road-following driving directions via OSRM (Open Source Routing
// Machine). Defaults to the public demo server, which is rate-limited and
// explicitly NOT for production use — set OSRM_BASE_URL to a self-hosted
// instance (https://project-osrm.org/docs/v5.24.0/api/) before going live.
// Falls back to a straight-line (haversine) estimate if OSRM is unreachable
// or can't route the given points, so the tour map still works offline.
const OSRM_BASE_URL = process.env.OSRM_BASE_URL || "https://router.project-osrm.org";

type Stop = { lat: number; lng: number };

function haversineMiles(a: Stop, b: Stop) {
  const R = 3958.8;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.asin(Math.min(1, Math.sqrt(h)));
}

function haversineFallback(stops: Stop[]) {
  const legs: { distanceMiles: number; durationMin: number }[] = [];
  let totalDistanceMiles = 0;
  for (let i = 0; i < stops.length - 1; i++) {
    const miles = haversineMiles(stops[i], stops[i + 1]);
    const min = Math.max(3, Math.round(miles * 3));
    legs.push({ distanceMiles: Number(miles.toFixed(2)), durationMin: min });
    totalDistanceMiles += miles;
  }
  const totalDurationMin = legs.reduce((s, l) => s + l.durationMin, 0);
  return {
    source: "haversine-fallback" as const,
    coordinates: stops.map((s) => [s.lat, s.lng] as [number, number]),
    totalDistanceMiles: Number(totalDistanceMiles.toFixed(2)),
    totalDurationMin,
    legs,
  };
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const stops: Stop[] = body?.stops;

  if (!Array.isArray(stops) || stops.length === 0) {
    return NextResponse.json({ error: "stops (non-empty array) is required" }, { status: 400 });
  }

  if (stops.length === 1) {
    return NextResponse.json({
      source: "osrm",
      coordinates: [[stops[0].lat, stops[0].lng]],
      totalDistanceMiles: 0,
      totalDurationMin: 0,
      legs: [],
    });
  }

  const coordString = stops.map((s) => `${s.lng},${s.lat}`).join(";");
  const url = `${OSRM_BASE_URL}/route/v1/driving/${coordString}?overview=full&geometries=geojson`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (!res.ok) throw new Error(`OSRM responded ${res.status}`);
    const data = await res.json();

    if (data.code !== "Ok" || !data.routes?.[0]) {
      throw new Error(data.message || "OSRM could not find a route");
    }

    const route = data.routes[0];
    const coordinates: [number, number][] = route.geometry.coordinates.map(
      ([lng, lat]: [number, number]) => [lat, lng]
    );
    const legs = route.legs.map((leg: { distance: number; duration: number }) => ({
      distanceMiles: Number((leg.distance / 1609.34).toFixed(2)),
      durationMin: Math.round(leg.duration / 60),
    }));

    return NextResponse.json({
      source: "osrm",
      coordinates,
      totalDistanceMiles: Number((route.distance / 1609.34).toFixed(2)),
      totalDurationMin: Math.round(route.duration / 60),
      legs,
    });
  } catch {
    return NextResponse.json(haversineFallback(stops));
  }
}