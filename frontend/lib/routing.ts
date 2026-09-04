export type RouteStopInput = { lat: number; lng: number };

export type DrivingRouteResult = {
  source: "osrm" | "haversine-fallback";
  coordinates: [number, number][]; // [lat, lng] pairs, road-following polyline
  totalDistanceMiles: number;
  totalDurationMin: number;
  legs: { distanceMiles: number; durationMin: number }[]; // one entry per gap between consecutive stops
};

export async function fetchDrivingRoute(stops: RouteStopInput[]): Promise<DrivingRouteResult> {
  const res = await fetch("/api/route", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ stops }),
  });
  if (!res.ok) throw new Error("Route request failed");
  return res.json();
}

export type OptimizeResult = {
  source: "osrm-table" | "haversine-fallback" | "n/a";
  order: number[]; // indices into the original stops array, in optimized visiting order
};

export async function fetchOptimizedOrder(
  stops: RouteStopInput[],
  startIndex = 0
): Promise<OptimizeResult> {
  const res = await fetch("/api/optimize-route", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ stops, startIndex }),
  });
  if (!res.ok) throw new Error("Optimize request failed");
  return res.json();
}