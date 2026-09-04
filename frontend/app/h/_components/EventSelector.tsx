"use client";

import { useActiveEvent } from "@/lib/EventThemeContext";
import { CalendarIcon } from "@/lib/icons";

function statusLabel(status: string) {
  if (status === "active") return "Active";
  if (status === "ended") return "Past";
  return "Upcoming";
}

export default function EventSelector({ className = "" }: { className?: string }) {
  const { events, activeEvent, selectEvent, isLoading } = useActiveEvent();

  if (isLoading || events.length === 0) return null;

  return (
    <label
      className={`flex items-center gap-2 rounded-lg border border-border bg-panel px-3 py-2 text-[13px] text-ink ${className}`}
    >
      <CalendarIcon width={15} height={15} className="shrink-0 text-muted-2" />
      <select
        value={activeEvent?.id ?? ""}
        onChange={(e) => selectEvent(e.target.value)}
        className="w-full min-w-0 bg-transparent text-[13px] text-ink outline-none"
      >
        {events.map((ev) => (
          <option key={ev.id} value={ev.id}>
            {ev.name} — {statusLabel(ev.status)}
          </option>
        ))}
      </select>
    </label>
  );
}