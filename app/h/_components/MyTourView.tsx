"use client";

import { TOUR_STOPS } from "@/lib/mockData";
import HuntMap from "./HuntMap";
import {
  ShareIcon,
  PrintIcon,
  HouseIcon,
  RouteIcon,
  CalendarIcon,
  GridIcon,
  PlusIcon,
} from "@/lib/icons";

const totalMiles = TOUR_STOPS.reduce((s, t) => s + t.miles, 0);
const totalMin = TOUR_STOPS.reduce((s, t) => s + t.min, 0);

export default function MyTourView() {
  const hours = Math.floor(totalMin / 60);
  const mins = totalMin % 60;

  return (
    <div className="mx-auto max-w-[1400px] px-6 py-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold text-ink">Your Holiday Tour</h1>
          <p className="mt-1 text-[14px] text-muted">
            Plan your perfect route and enjoy the magic!
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button className="flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-[13px] font-medium text-ink hover:bg-panel">
            <ShareIcon width={15} height={15} />
            Share Tour
          </button>
          <button className="flex items-center gap-2 rounded-lg bg-purple px-4 py-2 text-[13px] font-medium text-white shadow-[0_0_16px_rgba(124,58,237,0.35)] hover:bg-purple-dark">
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
            <Stat icon={<HouseIcon width={16} height={16} />} value={String(TOUR_STOPS.length)} label="Stops" />
            <Stat icon={<RouteIcon width={16} height={16} />} value={totalMiles.toFixed(1)} label="Miles" />
            <Stat icon={<CalendarIcon width={16} height={16} />} value={`${hours}h ${mins}m`} label="Est. Time" />
          </div>

          <div className="mt-5 flex flex-col gap-2.5">
            {TOUR_STOPS.slice(0, 4).map((s) => (
              <div
                key={s.id}
                className="flex items-center gap-3 rounded-lg border border-border bg-panel-2/60 p-2.5"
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
                <GridIcon width={16} height={16} className="shrink-0 text-muted-2" />
              </div>
            ))}
          </div>

          <button className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-border py-2.5 text-[13px] font-medium text-muted hover:border-green hover:text-green">
            <PlusIcon width={14} height={14} />
            Add a Stop
          </button>
        </div>

        {/* Map panel */}
        <div className="card-glass flex flex-col rounded-xl p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-ink">Tour Map</h2>
            <button className="flex items-center gap-1.5 rounded-lg bg-panel-2 px-3 py-1.5 text-[12px] font-medium text-ink hover:bg-panel">
              <RouteIcon width={14} height={14} />
              Optimize Route
            </button>
          </div>

          <div className="relative mt-4 flex-1">
            <HuntMap
              center={[33.84, -84.30]}
              zoom={11}
              route={TOUR_STOPS.map((s) => [s.lat, s.lng] as [number, number])}
              pins={TOUR_STOPS.map((s) => ({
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
              <p className="text-[15px] font-bold text-ink">{TOUR_STOPS.length}</p>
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
    </div>
  );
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
