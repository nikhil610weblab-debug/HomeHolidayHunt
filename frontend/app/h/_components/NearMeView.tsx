"use client";

import { useEffect, useMemo, useState } from "react";
import HuntMap from "./HuntMap";
import EventSelector from "./EventSelector";
import { listHomesRequest, type ApiHome } from "@/lib/api";
import { useActiveEvent } from "@/lib/EventThemeContext";
import { SearchIcon, LocateIcon } from "@/lib/icons";
import type { LatLngExpression } from "leaflet";

const DEFAULT_CENTER: LatLngExpression = [33.88, -84.34];

export default function NearMeView() {
  const { activeEvent } = useActiveEvent();
  const [homes, setHomes] = useState<ApiHome[]>([]);
  const [isLoadingHomes, setIsLoadingHomes] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [center, setCenter] = useState<LatLngExpression>(DEFAULT_CENTER);
  const [zoom, setZoom] = useState(11);
  const [isSearching, setIsSearching] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoadingHomes(true);
    (async () => {
      try {
        const res = await listHomesRequest(undefined, activeEvent?.id);
        if (!cancelled) setHomes(res.homes);
      } catch {
        if (!cancelled) setLoadError("Couldn't load homes from the server. Is the backend running?");
      } finally {
        if (!cancelled) setIsLoadingHomes(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeEvent?.id]);

  const homeCount = homes.length;
  const highlyRatedCount = homes.filter((h) => h.ratingAvg >= 4).length;

  const filteredHomes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return homes;
    const matches = homes.filter(
      (h) =>
        h.address.toLowerCase().includes(q) ||
        h.city.toLowerCase().includes(q) ||
        h.state.toLowerCase().includes(q)
    );
    return matches.length ? matches : homes;
  }, [homes, query]);

  const mapPins = filteredHomes.map((h) => ({
    id: h.id,
    lat: h.lat,
    lng: h.lng,
    label: `${h.title ? `${h.title} — ` : ""}${h.address}, ${h.city}`,
    kind: "home" as const,
  }));

  async function runSearch() {
    const q = query.trim();
    if (!q) return;

    setNotice(null);
    setIsSearching(true);
    try {
      const q2 = q.toLowerCase();
      const localMatches = homes.filter(
        (h) => h.address.toLowerCase().includes(q2) || h.city.toLowerCase().includes(q2)
      );

      if (localMatches.length) {
        setCenter([localMatches[0].lat, localMatches[0].lng]);
        setZoom(13);
        setNotice(
          `Found ${localMatches.length} home${localMatches.length === 1 ? "" : "s"} matching "${q}".`
        );
        return;
      }

      // No real listing matches — try geocoding the typed address/location
      // so the visitor can at least see the area.
      const res = await fetch(`/api/geocode?address=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (res.ok && typeof data.lat === "number" && typeof data.lng === "number") {
        setCenter([data.lat, data.lng]);
        setZoom(13);
        setNotice(`Showing the area around "${q}". No listed homes there yet.`);
      } else {
        setNotice(`Couldn't find "${q}". Try a different city, neighborhood or address.`);
      }
    } catch {
      setNotice("Search failed. Please check your connection and try again.");
    } finally {
      setIsSearching(false);
    }
  }

  function handleLocate() {
    if (!navigator.geolocation) {
      setNotice("Geolocation isn't available in this browser.");
      return;
    }
    setIsLocating(true);
    setNotice(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setCenter([coords.latitude, coords.longitude]);
        setZoom(13);
        setIsLocating(false);
      },
      () => {
        setNotice("Couldn't access your location. Check your browser permissions.");
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] px-6 py-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold text-ink">Explore Homes Near You</h1>
          <p className="mt-1 text-[14px] text-muted">
            {activeEvent
              ? `Find beautifully decorated homes for ${activeEvent.name}.`
              : "Find beautifully decorated holiday homes in your area."}
          </p>
        </div>
        <EventSelector className="w-full max-w-[260px] sm:w-auto" />
      </div>

      <div className="relative mt-5 max-w-md">
        <button
          type="button"
          onClick={runSearch}
          aria-label="Search"
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-2 hover:text-ink"
        >
          <SearchIcon width={16} height={16} className="pointer-events-none" />
        </button>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              runSearch();
            }
          }}
          placeholder="Enter city, neighborhood or address"
          className="w-full rounded-lg border border-border bg-panel py-2.5 pl-10 pr-10 text-[14px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
        />
        <button
          type="button"
          onClick={handleLocate}
          aria-label="Use my location"
          title="Use my location"
          disabled={isLocating}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-2 hover:text-green disabled:opacity-50"
        >
          <LocateIcon width={16} height={16} className={isLocating ? "animate-pulse" : ""} />
        </button>
      </div>

      {(notice || isSearching || loadError) && (
        <p className="mt-2 max-w-md text-[12.5px] text-muted">
          {isSearching ? "Searching…" : loadError || notice}
        </p>
      )}

      <div className="relative mt-5 h-[520px]">
        <HuntMap showLocate center={center} zoom={zoom} pins={mapPins} />

        <div className="absolute bottom-4 right-4 flex items-center gap-4 rounded-lg border border-border bg-panel/95 px-4 py-2.5 text-[13px] text-ink">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-green" />
            {isLoadingHomes ? "Loading…" : `${homeCount} Homes Near You`}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-red" />
            {highlyRatedCount} Highly Rated
          </span>
        </div>
      </div>
    </div>
  );
}
