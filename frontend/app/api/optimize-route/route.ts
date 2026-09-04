import { NextRequest, NextResponse } from "next/server";

// Nearest-neighbour tour optimization, using OSRM's Table service for a
// real road-network duration matrix (falls back to straight-line distances
// if OSRM is unreachable). Followed by a light 2-opt pass, which cleans up
// the obvious route crossings the greedy nearest-neighbour heuristic leaves
// behind — cheap to run at the stop counts a holiday tour realistically has.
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

function haversineMatrix(stops: Stop[]): number[][] {
  return stops.map((a) => stops.map((b) => haversineMiles(a, b)));
}

async function osrmDurationMatrix(stops: Stop[]): Promise<number[][] | null> {
  const coordString = stops.map((s) => `${s.lng},${s.lat}`).join(";");
  const url = `${OSRM_BASE_URL}/table/v1/driving/${coordString}?annotations=duration`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (!res.ok) return null;
    const data = await res.json();
    if (data.code !== "Ok" || !Array.isArray(data.durations)) return null;
    return data.durations as number[][];
  } catch {
    return null;
  }
}

// Classic greedy nearest-neighbour: from the current stop, always go to the
// closest unvisited stop next.
function nearestNeighborOrder(matrix: number[][], startIndex: number): number[] {
  const n = matrix.length;
  const visited = new Array(n).fill(false);
  const order = [startIndex];
  visited[startIndex] = true;
  let current = startIndex;

  for (let step = 1; step < n; step++) {
    let best = -1;
    let bestCost = Infinity;
    for (let j = 0; j < n; j++) {
      if (!visited[j] && matrix[current][j] < bestCost) {
        bestCost = matrix[current][j];
        best = j;
      }
    }
    order.push(best);
    visited[best] = true;
    current = best;
  }
  return order;
}

function routeCost(order: number[], matrix: number[][]) {
  let cost = 0;
  for (let i = 0; i < order.length - 1; i++) cost += matrix[order[i]][order[i + 1]];
  return cost;
}

function twoOptImprove(order: number[], matrix: number[][]): number[] {
  let best = order.slice();
  let bestCost = routeCost(best, matrix);
  let improved = true;
  let guard = 0;

  while (improved && guard < 25) {
    improved = false;
    guard++;
    for (let i = 1; i < best.length - 2; i++) {
      for (let k = i + 1; k < best.length - 1; k++) {
        const candidate = [
          ...best.slice(0, i),
          ...best.slice(i, k + 1).reverse(),
          ...best.slice(k + 1),
        ];
        const candidateCost = routeCost(candidate, matrix);
        if (candidateCost < bestCost - 1e-6) {
          best = candidate;
          bestCost = candidateCost;
          improved = true;
        }
      }
    }
  }
  return best;
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const stops: Stop[] = body?.stops;
  const startIndex = Number.isInteger(body?.startIndex) ? body.startIndex : 0;

  if (!Array.isArray(stops) || stops.length === 0) {
    return NextResponse.json({ error: "stops (non-empty array) is required" }, { status: 400 });
  }

  if (stops.length < 3) {
    // Nothing meaningful to reorder with 0-2 stops.
    return NextResponse.json({ source: "n/a", order: stops.map((_, i) => i) });
  }

  const osrmMatrix = await osrmDurationMatrix(stops);
  const matrix = osrmMatrix || haversineMatrix(stops);
  const source = osrmMatrix ? "osrm-table" : "haversine-fallback";

  const greedyOrder = nearestNeighborOrder(matrix, startIndex);
  const order = twoOptImprove(greedyOrder, matrix);

  return NextResponse.json({ source, order });
}