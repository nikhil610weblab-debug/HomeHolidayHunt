"use client";

import dynamic from "next/dynamic";
import type { LatLngExpression } from "leaflet";
import type { LeafletPin } from "./LeafletMap";

const LeafletMap = dynamic(() => import("./LeafletMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[320px] w-full items-center justify-center rounded-xl border border-border bg-panel text-sm text-muted">
      Loading map…
    </div>
  ),
});

export default function HuntMap({
  children,
  showLocate = false,
  center = [33.749, -84.388],
  zoom = 11,
  pins,
  route,
}: {
  children?: React.ReactNode;
  showLocate?: boolean;
  center?: LatLngExpression;
  zoom?: number;
  pins?: LeafletPin[];
  route?: LatLngExpression[];
}) {
  return (
    <LeafletMap
      center={center}
      zoom={zoom}
      pins={pins}
      route={route}
      showLocate={showLocate}
    >
      {children}
    </LeafletMap>
  );
}
