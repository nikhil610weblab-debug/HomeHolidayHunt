"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { TOUR_STOPS } from "@/lib/mockData";
import HuntMap from "./HuntMap";
import EventSelector from "./EventSelector";
import { useActiveEvent } from "@/lib/EventThemeContext";
import { fetchDrivingRoute, fetchOptimizedOrder } from "@/lib/routing";
import {
  ShareIcon,
  PrintIcon,
  HouseIcon,
  RouteIcon,
  CalendarIcon,
  GridIcon,
  PlusIcon,
  TrashIcon,
  FacebookIcon,
  WhatsAppIcon,
  MailIcon,
  LinkIcon,
  CheckIcon,
  WarningIcon,
} from "@/lib/icons";

type Stop = {
  id: string;
  order: number;
  address: string;
  miles: number;
  min: number;
  lat: number;
  lng: number;
};

const STORAGE_KEY_DEFAULT = "hhh_my_tour";

function storageKeyFor(eventId?: string | null) {
  return eventId ? `hhh_my_tour_${eventId}` : STORAGE_KEY_DEFAULT;
}

function haversineMiles(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 3958.8; // miles
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.asin(Math.min(1, Math.sqrt(h)));
}

function loadStops(key: string): Stop[] {
  if (typeof window === "undefined") return TOUR_STOPS as Stop[];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return TOUR_STOPS as Stop[];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length) return parsed;
    return TOUR_STOPS as Stop[];
  } catch {
    return TOUR_STOPS as Stop[];
  }
}

export default function MyTourView() {
  const { activeEvent } = useActiveEvent();
  const storageKey = storageKeyFor(activeEvent?.id);
  const [stops, setStops] = useState<Stop[]>(() => loadStops(storageKeyFor(undefined)));
  const [isAdding, setIsAdding] = useState(false);
  const [newAddress, setNewAddress] = useState("");
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [copyOk, setCopyOk] = useState(false);
  const shareRef = useRef<HTMLDivElement>(null);
  const [hydrated, setHydrated] = useState(false);

  // Real driving route (OSRM), replacing the old straight-line polyline.
  const [routeGeometry, setRouteGeometry] = useState<[number, number][]>([]);
  const [routeSource, setRouteSource] = useState<"osrm" | "haversine-fallback" | null>(null);
  const [isRouting, setIsRouting] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);

  useEffect(() => setHydrated(true), []);

  // Re-load the stops list whenever the visitor switches events, so each
  // event keeps its own separate tour.
  useEffect(() => {
    if (!hydrated) return;
    setStops(loadStops(storageKey));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(storageKey, JSON.stringify(stops));
  }, [stops, hydrated, storageKey]);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (shareRef.current && !shareRef.current.contains(e.target as Node)) {
        setShareOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  // Only re-fetch the route when a stop's position/order/identity actually
  // changes — not when miles/min get overwritten below by this same effect
  // (that would otherwise trigger an infinite fetch loop).
  const routeKey = useMemo(
    () => stops.map((s) => `${s.id}:${s.lat.toFixed(5)}:${s.lng.toFixed(5)}`).join("|"),
    [stops]
  );

  useEffect(() => {
    if (!hydrated) return;
    if (stops.length < 2) {
      setRouteGeometry([]);
      setRouteSource(null);
      return;
    }

    let cancelled = false;
    setIsRouting(true);

    fetchDrivingRoute(stops.map((s) => ({ lat: s.lat, lng: s.lng })))
      .then((result) => {
        if (cancelled) return;
        setRouteGeometry(result.coordinates);
        setRouteSource(result.source);
        // Replace each stop's estimated distance/time with the real
        // per-leg driving numbers so the itinerary list matches the map.
        setStops((prev) =>
          prev.map((s, i) => {
            if (i === 0) return s.miles === 0 && s.min === 0 ? s : { ...s, miles: 0, min: 0 };
            const leg = result.legs[i - 1];
            if (!leg) return s;
            if (s.miles === leg.distanceMiles && s.min === leg.durationMin) return s;
            return { ...s, miles: leg.distanceMiles, min: leg.durationMin };
          })
        );
      })
      .catch(() => {
        if (!cancelled) {
          setRouteGeometry([]);
          setRouteSource(null);
        }
      })
      .finally(() => {
        if (!cancelled) setIsRouting(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, routeKey]);

  const totalMiles = useMemo(() => stops.reduce((s, t) => s + t.miles, 0), [stops]);
  const totalMin = useMemo(() => stops.reduce((s, t) => s + t.min, 0), [stops]);
  const hours = Math.floor(totalMin / 60);
  const mins = totalMin % 60;

  async function handleAddStop() {
    const address = newAddress.trim();
    if (!address) {
      setAddError("Enter an address to add it to your tour.");
      return;
    }
    setAddError(null);
    setIsGeocoding(true);
    try {
      const res = await fetch(`/api/geocode?address=${encodeURIComponent(address)}`);
      const data = await res.json();
      if (!res.ok || typeof data.lat !== "number" || typeof data.lng !== "number") {
        setAddError("Couldn't locate that address. Try adding more detail.");
        return;
      }

      // Quick straight-line estimate for instant feedback — the real
      // OSRM-based driving distance replaces this a moment later.
      const last = stops[stops.length - 1];
      const miles = last ? haversineMiles(last, { lat: data.lat, lng: data.lng }) : 0;
      const min = last ? Math.max(3, Math.round(miles * 3)) : 0;

      const stop: Stop = {
        id: `t-${Date.now()}`,
        order: stops.length + 1,
        address,
        miles: Number(miles.toFixed(1)),
        min,
        lat: data.lat,
        lng: data.lng,
      };

      setStops((prev) => [...prev, stop]);
      setNewAddress("");
      setIsAdding(false);
    } catch {
      setAddError("Something went wrong adding that stop. Please try again.");
    } finally {
      setIsGeocoding(false);
    }
  }

  function removeStop(id: string) {
    setStops((prev) =>
      prev.filter((s) => s.id !== id).map((s, i) => ({ ...s, order: i + 1 }))
    );
  }

  async function handleOptimize() {
    if (stops.length < 3 || isOptimizing) return;
    setIsOptimizing(true);
    setAddError(null);
    try {
      const result = await fetchOptimizedOrder(
        stops.map((s) => ({ lat: s.lat, lng: s.lng })),
        0 // keep the first stop as the tour's starting point
      );
      setStops((prev) => {
        const reordered = result.order.map((idx) => prev[idx]);
        return reordered.map((s, i) => ({ ...s, order: i + 1 }));
      });
    } catch {
      setAddError("Couldn't optimize the route right now. Please try again.");
    } finally {
      setIsOptimizing(false);
    }
  }

  const shareUrl = typeof window !== "undefined" ? window.location.href : "";
  const shareText = `Check out my Holiday Home Tour — ${stops.length} stops, ${totalMiles.toFixed(
    1
  )} miles of holiday lights!`;

  function openShareWindow(url: string) {
    window.open(url, "_blank", "noopener,noreferrer,width=600,height=650");
    setShareOpen(false);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopyOk(true);
      setTimeout(() => setCopyOk(false), 1800);
    } catch {
      setAddError("Couldn't copy the link.");
    }
  }

  function handlePrint() {
    const win = window.open("", "_blank", "width=800,height=900");
    if (!win) return;

    const rows = stops
      .map(
        (s) => `
        <tr>
          <td style="padding:8px 10px;border-bottom:1px solid #ddd;font-weight:700;">${s.order}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #ddd;">${escapeHtml(s.address)}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #ddd;">${s.miles} mi</td>
          <td style="padding:8px 10px;border-bottom:1px solid #ddd;">${s.min} min</td>
        </tr>`
      )
      .join("");

    win.document.write(`
      <html>
        <head>
          <title>My Holiday Tour Route</title>
          <style>
            body { font-family: -apple-system, Arial, sans-serif; color: #1a1a1a; padding: 32px; }
            h1 { margin: 0 0 4px; }
            p.sub { color: #555; margin: 0 0 20px; }
            table { width: 100%; border-collapse: collapse; }
            th { text-align: left; padding: 8px 10px; border-bottom: 2px solid #333; }
            .summary { margin-top: 20px; font-weight: 600; }
          </style>
        </head>
        <body>
          <h1>My Holiday Home Tour</h1>
          <p class="sub">${stops.length} stops · ${totalMiles.toFixed(1)} miles · ${hours}h ${mins}m estimated</p>
          <table>
            <thead>
              <tr>
                <th>#</th><th>Address</th><th>Distance</th><th>Time</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
          <p class="summary">Enjoy your holiday tour! 🎄</p>
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 300);
  }

  return (
    <div className="mx-auto max-w-[1400px] px-6 py-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold text-ink">Your Holiday Tour</h1>
          <p className="mt-1 text-[14px] text-muted">
            {activeEvent
              ? `Planning your route for ${activeEvent.name}.`
              : "Plan your perfect route and enjoy the magic!"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <EventSelector className="w-full max-w-[260px] sm:w-auto" />
          <div className="relative" ref={shareRef}>
            <button
              onClick={() => setShareOpen((v) => !v)}
              className="flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-[13px] font-medium text-ink hover:bg-panel"
            >
              <ShareIcon width={15} height={15} />
              Share Tour
            </button>

            {shareOpen && (
              <div className="absolute right-0 z-20 mt-2 w-56 rounded-lg border border-border bg-panel-2 p-2 shadow-xl">
                <button
                  onClick={() =>
                    openShareWindow(
                      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`
                    )
                  }
                  className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px] text-ink hover:bg-panel"
                >
                  <FacebookIcon /> Share to Facebook
                </button>
                <button
                  onClick={() =>
                    openShareWindow(
                      `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`
                    )
                  }
                  className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px] text-ink hover:bg-panel"
                >
                  <WhatsAppIcon /> Share to WhatsApp
                </button>
                <a
                  href={`mailto:?subject=${encodeURIComponent(
                    "My Holiday Home Tour"
                  )}&body=${encodeURIComponent(`${shareText}\n\n${shareUrl}`)}`}
                  onClick={() => setShareOpen(false)}
                  className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px] text-ink hover:bg-panel"
                >
                  <MailIcon /> Share via Email
                </a>
                <button
                  onClick={copyLink}
                  className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px] text-ink hover:bg-panel"
                >
                  {copyOk ? <CheckIcon width={16} height={16} className="text-green" /> : <LinkIcon width={16} height={16} />}
                  {copyOk ? "Link copied!" : "Copy link"}
                </button>
              </div>
            )}
          </div>

          <button
            onClick={handlePrint}
            className="flex items-center gap-2 rounded-lg bg-purple px-4 py-2 text-[13px] font-medium text-white shadow-[0_0_16px_rgba(124,58,237,0.35)] hover:bg-purple-dark"
          >
            <PrintIcon width={15} height={15} />
            Print Route
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-[420px_1fr]">
        {/* Overview panel */}
        <div className="card-glass rounded-xl p-5">
          <h2 className="text-[15px] font-semibold text-ink">Tour Overview</h2>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <Stat icon={<HouseIcon width={16} height={16} />} value={String(stops.length)} label="Stops" />
            <Stat icon={<RouteIcon width={16} height={16} />} value={totalMiles.toFixed(1)} label="Miles" />
            <Stat icon={<CalendarIcon width={16} height={16} />} value={`${hours}h ${mins}m`} label="Est. Time" />
          </div>

          <div className="mt-5 flex max-h-[340px] flex-col gap-2.5 overflow-y-auto pr-1">
            {stops.map((s) => (
              <div
                key={s.id}
                className="group flex items-center gap-3 rounded-lg border border-border bg-panel-2/60 p-2.5"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red text-[11px] font-bold text-white">
                  {s.order}
                </span>
                <div className="h-11 w-14 shrink-0 overflow-hidden rounded-md holiday-gradient-soft">
                  <div className="flex h-full w-full items-center justify-center text-gold">
                    <HouseIcon width={18} height={18} />
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-ink">{s.address}</p>
                  <p className="text-[11.5px] text-muted-2">
                    {s.miles} mi · {s.min} min
                  </p>
                </div>
                <button
                  onClick={() => removeStop(s.id)}
                  aria-label="Remove stop"
                  title="Remove stop"
                  className="shrink-0 text-muted-2 opacity-0 transition hover:text-red group-hover:opacity-100"
                >
                  <TrashIcon width={15} height={15} />
                </button>
                <GridIcon width={16} height={16} className="shrink-0 text-muted-2" />
              </div>
            ))}
            {stops.length === 0 && (
              <p className="py-4 text-center text-[13px] text-muted-2">
                No stops yet — add your first one below.
              </p>
            )}
          </div>

          {isAdding ? (
            <div className="mt-4 rounded-lg border border-border bg-panel-2/60 p-3">
              <input
                autoFocus
                value={newAddress}
                onChange={(e) => setNewAddress(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddStop();
                  }
                }}
                placeholder="Enter an address"
                className="w-full rounded-lg border border-border bg-panel px-3.5 py-2 text-[13.5px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
              />
              {addError && <p className="mt-1.5 text-[12px] text-red-300">{addError}</p>}
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  onClick={handleAddStop}
                  disabled={isGeocoding}
                  className="flex-1 rounded-lg holiday-gradient py-2 text-[12.5px] font-semibold text-white disabled:opacity-60"
                >
                  {isGeocoding ? "Adding…" : "Add"}
                </button>
                <button
                  onClick={() => {
                    setIsAdding(false);
                    setAddError(null);
                    setNewAddress("");
                  }}
                  className="flex-1 rounded-lg border border-border py-2 text-[12.5px] font-medium text-muted hover:bg-panel"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setIsAdding(true)}
              className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-border py-2.5 text-[13px] font-medium text-muted hover:border-green hover:text-green"
            >
              <PlusIcon width={14} height={14} />
              Add a Stop
            </button>
          )}
        </div>

        {/* Map panel */}
        <div className="card-glass flex flex-col rounded-xl p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-ink">Tour Map</h2>
            <button
              onClick={handleOptimize}
              disabled={stops.length < 3 || isOptimizing}
              title={stops.length < 3 ? "Add at least 3 stops to optimize" : undefined}
              className="flex items-center gap-1.5 rounded-lg bg-panel-2 px-3 py-1.5 text-[12px] font-medium text-ink hover:bg-panel disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RouteIcon width={14} height={14} />
              {isOptimizing ? "Optimizing…" : "Optimize Route"}
            </button>
          </div>

          {stops.length >= 2 && (
            <p className="mt-2 flex items-center gap-1.5 text-[11.5px]">
              {isRouting ? (
                <span className="text-muted-2">Calculating driving route…</span>
              ) : routeSource === "osrm" ? (
                <span className="flex items-center gap-1 text-green">
                  <CheckIcon width={12} height={12} /> Real driving route (OSRM)
                </span>
              ) : routeSource === "haversine-fallback" ? (
                <span className="flex items-center gap-1 text-amber-300/90">
                  <WarningIcon width={12} height={12} /> Estimated route — OSRM unavailable, showing straight-line distances
                </span>
              ) : null}
            </p>
          )}

          <div className="relative mt-4 flex-1">
            <HuntMap
              center={stops.length ? [stops[0].lat, stops[0].lng] : [33.84, -84.3]}
              zoom={11}
              route={
                routeGeometry.length
                  ? routeGeometry
                  : stops.map((s) => [s.lat, s.lng] as [number, number])
              }
              pins={stops.map((s) => ({
                id: s.id,
                lat: s.lat,
                lng: s.lng,
                label: `${s.order}. ${s.address}`,
                kind: "home" as const,
              }))}
            />
          </div>

          <div className="mt-4 flex items-center justify-around rounded-lg border border-border bg-panel-2/50 py-3 text-center">
            <div>
              <p className="text-[15px] font-bold text-ink">{stops.length}</p>
              <p className="text-[11px] text-muted-2">Stops</p>
            </div>
            <div className="h-8 w-px bg-border" />
            <div>
              <p className="text-[15px] font-bold text-ink">{totalMiles.toFixed(1)}</p>
              <p className="text-[11px] text-muted-2">Miles</p>
            </div>
            <div className="h-8 w-px bg-border" />
            <div>
              <p className="text-[15px] font-bold text-ink">
                {hours}h {mins}m
              </p>
              <p className="text-[11px] text-muted-2">Est. Time</p>
            </div>
          </div>
        </div>
      </div>
    </div >
  );
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="rounded-lg border border-border bg-panel-2/60 p-3 text-center">
      <div className="mx-auto flex h-7 w-7 items-center justify-center rounded-full holiday-gradient-soft text-gold">
        {icon}
      </div>
      <p className="mt-1.5 text-[15px] font-bold text-ink">{value}</p>
      <p className="text-[11px] text-muted-2">{label}</p>
    </div>
  );
}