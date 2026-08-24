"use client";

import { useEffect, useState } from "react";
import {
  CircleMarker,
  MapContainer,
  Polyline,
  Popup,
  TileLayer,
  useMap,
  ZoomControl,
} from "react-leaflet";
import type { LatLngExpression } from "leaflet";

export type LeafletPin = {
  id: string;
  lat: number;
  lng: number;
  label: string;
  kind?: "home" | "event";
};

type LeafletMapProps = {
  center: LatLngExpression;
  zoom?: number;
  pins?: LeafletPin[];
  route?: LatLngExpression[];
  showLocate?: boolean;
  className?: string;
  children?: React.ReactNode;
};

function MapViewport({
  center,
  zoom,
  locateRequested,
  onLocateDone,
}: {
  center: LatLngExpression;
  zoom: number;
  locateRequested: boolean;
  onLocateDone: () => void;
}) {
  const map = useMap();

  useEffect(() => {
    map.setView(center, zoom, { animate: true });
  }, [center, zoom, map]);

  useEffect(() => {
    if (!locateRequested) return;

    if (!navigator.geolocation) {
      onLocateDone();
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        map.flyTo([coords.latitude, coords.longitude], Math.max(map.getZoom(), 13), {
          duration: 1,
        });
        onLocateDone();
      },
      () => onLocateDone(),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, [locateRequested, map, onLocateDone]);

  return null;
}

export default function LeafletMap({
  center,
  zoom = 11,
  pins = [],
  route = [],
  showLocate = false,
  className = "",
  children,
}: LeafletMapProps) {
  const [locateRequested, setLocateRequested] = useState(false);

  return (
    <div className={`relative h-full min-h-[320px] w-full overflow-hidden rounded-xl ${className}`}>
      <MapContainer
        center={center}
        zoom={zoom}
        zoomControl={false}
        scrollWheelZoom
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ZoomControl position="bottomleft" />

        <MapViewport
          center={center}
          zoom={zoom}
          locateRequested={locateRequested}
          onLocateDone={() => setLocateRequested(false)}
        />

        {route.length > 1 && (
          <Polyline
            positions={route}
            pathOptions={{ color: "#dc2626", weight: 4, dashArray: "8 7", opacity: 0.9 }}
          />
        )}

        {pins.map((pin) => (
          <CircleMarker
            key={pin.id}
            center={[pin.lat, pin.lng]}
            radius={9}
            pathOptions={{
              color: "#ffffff",
              weight: 2,
              fillColor: pin.kind === "event" ? "#dc2626" : "#16a34a",
              fillOpacity: 1,
            }}
          >
            <Popup>
              <div className="min-w-[160px]">
                <strong>{pin.label}</strong>
                {pin.kind && (
                  <div className="mt-1 text-xs capitalize">{pin.kind === "event" ? "Active event" : "Holiday home"}</div>
                )}
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>

      {showLocate && (
        <button
          type="button"
          aria-label="Use my location"
          onClick={() => setLocateRequested(true)}
          className="absolute bottom-16 left-4 z-[1000] flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-panel text-ink shadow-lg hover:bg-panel-2"
          title="Use my location"
        >
          <span className="text-base">⌖</span>
        </button>
      )}

      {children}
    </div>
  );
}
