"use client";

import { useState } from "react";
import HuntMap from "./HuntMap";
import { HOME_PINS } from "@/lib/mockData";
import { SearchIcon, LocateIcon } from "@/lib/icons";

export default function NearMeView() {
  const [query, setQuery] = useState("");
  const homeCount = HOME_PINS.filter((p) => p.kind === "home").length;
  const eventCount = HOME_PINS.filter((p) => p.kind === "event").length;
  const mapPins = HOME_PINS.map((p) => ({
    id: p.id,
    lat: p.lat,
    lng: p.lng,
    label: `${p.address}, ${p.city}`,
    kind: p.kind,
  }));

  return (
    <div className="mx-auto max-w-[1400px] px-6 py-8">
      <h1 className="text-[28px] font-bold text-ink">Explore Homes Near You</h1>
      <p className="mt-1 text-[14px] text-muted">
        Find beautifully decorated homes in your area.
      </p>

      <div className="relative mt-5 max-w-md">
        <SearchIcon
          width={16}
          height={16}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-2"
        />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter city, neighborhood or address"
          className="w-full rounded-lg border border-border bg-panel py-2.5 pl-10 pr-4 text-[14px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
        />
        <LocateIcon
          width={16}
          height={16}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-2"
        />
      </div>

      <div className="relative mt-5 h-[520px]">
        <HuntMap
          showLocate
          center={[33.88, -84.34]}
          zoom={11}
          pins={mapPins}
        />

        <div className="absolute bottom-4 right-4 flex items-center gap-4 rounded-lg border border-border bg-panel/95 px-4 py-2.5 text-[13px] text-ink">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-green" />
            {homeCount * 5} Homes Near You
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-red" />
            {eventCount} Active Events
          </span>
        </div>
      </div>
    </div>
  );
}
