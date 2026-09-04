"use client";

import { useEffect, useRef, useState } from "react";
import { ApiSponsor, listSponsorsRequest, trackSponsorImpressionRequest } from "@/lib/api";
import { CrownIcon } from "@/lib/icons";

const ROTATE_MS = 6000;

const TIER_LABEL: Record<string, string> = {
  platinum: "Platinum Sponsor",
  gold: "Gold Sponsor",
  local: "Local Business",
};

export default function SponsorBar() {
  const [sponsors, setSponsors] = useState<ApiSponsor[]>([]);
  const [city, setCity] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const [dismissed, setDismissed] = useState(false);

  // 1. Best-effort city detection: browser geolocation -> reverse geocode.
  // Silent on failure/denial — sponsors just fall back to general (no-city)
  // ones, never blocks or errors the page.
  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const res = await fetch(
            `/api/reverse-geocode?lat=${coords.latitude}&lng=${coords.longitude}`
          );
          const data = await res.json();
          if (data?.city) setCity(data.city);
        } catch {
          // ignore — general sponsors still show
        }
      },
      () => {
        // permission denied / unavailable — general sponsors still show
      },
      { timeout: 6000 }
    );
  }, []);

  // 2. Load sponsors once we know (or gave up on) the city.
  useEffect(() => {
    let cancelled = false;
    listSponsorsRequest(city || undefined)
      .then((res) => {
        if (!cancelled) setSponsors(res.sponsors);
      })
      .catch(() => {
        if (!cancelled) setSponsors([]);
      });
    return () => {
      cancelled = true;
    };
  }, [city]);

  // 3. Rotate through sponsors with a brief fade transition.
  useEffect(() => {
    if (sponsors.length <= 1) return;
    const timer = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIndex((i) => (i + 1) % sponsors.length);
        setVisible(true);
      }, 250);
    }, ROTATE_MS);
    return () => clearInterval(timer);
  }, [sponsors.length]);

  // 4. Log an impression every time the visible sponsor changes.

  const loggedRef = useRef<string | null>(null);
  useEffect(() => {
    const current = sponsors[index];
    if (!current) return;
    const key = `${current.id}-${index}`;
    if (loggedRef.current === key) return;
    loggedRef.current = key;
    trackSponsorImpressionRequest(current.id, { type: "impression", city }).catch(() => {});
  }, [sponsors, index, city]);

  if (dismissed || sponsors.length === 0) return null;

  const current = sponsors[index];

  function handleClick() {
    trackSponsorImpressionRequest(current.id, { type: "click", city }).catch(() => {});
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-panel/95 backdrop-blur-sm">
      <div
        className={`mx-auto flex max-w-[900px] items-center gap-3 px-4 py-2.5 transition-opacity duration-300 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg holiday-gradient-soft text-gold">
          <CrownIcon width={14} height={14} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold text-white">{current.name}</p>
          <p className="truncate text-[11px] text-white/50">
            {TIER_LABEL[current.tier] ?? current.tier}
            {current.city ? ` · ${current.city}` : ""}
          </p>
        </div>
        {current.url && (
          <a
            href={current.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleClick}
            className="shrink-0 rounded-lg holiday-gradient px-3 py-1.5 text-[11.5px] font-semibold text-white"
          >
            Visit
          </a>
        )}
        <div className="flex shrink-0 gap-1">
          {sponsors.map((s, i) => (
            <span
              key={s.id}
              className={`h-1.5 w-1.5 rounded-full ${i === index ? "bg-gold" : "bg-white/20"}`}
            />
          ))}
        </div>
        <button
          onClick={() => setDismissed(true)}
          aria-label="Dismiss sponsor bar"
          className="shrink-0 text-[16px] leading-none text-white/40 hover:text-white/70"
        >
          ×
        </button>
      </div>
    </div>
  );
}