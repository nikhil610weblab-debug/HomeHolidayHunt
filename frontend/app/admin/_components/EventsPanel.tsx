"use client";

import { useEffect, useState } from "react";
import {
  ApiError,
  ApiEvent,
  activateEventRequest,
  createEventRequest,
  listEventsRequest,
  updateEventRequest,
} from "@/lib/api";
import { CalendarIcon, CheckIcon, PlusIcon, WarningIcon } from "@/lib/icons";
import { THEME_OPTIONS, THEME_PRESETS, ThemeKey } from "@/lib/eventThemes";

function toDateInput(value: string) {
  return value ? value.slice(0, 10) : "";
}
const ICONS = ["tree", "pumpkin", "shamrock", "sparkles", "egg", "sun"];

export default function EventsPanel({ token }: { token: string }) {
  const [events, setEvents] = useState<ApiEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function refresh() {
    setIsLoading(true);
    setError(null);
    try {
      const res = await listEventsRequest();
      setEvents(res.events);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't load events.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleActivate(id: string) {
    setBusyId(id);
    try {
      await activateEventRequest(token, id);
      await refresh();
    } catch (err) {
      alert(err instanceof ApiError ? err.message : "Couldn't activate this event.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="text-[13px] text-muted">
          Only one event can be <span className="text-green">active</span> for visitors at a time.
        </p>
        <button
          onClick={() => setIsCreating((v) => !v)}
          className="flex items-center gap-1.5 rounded-lg border border-border px-3.5 py-1.5 text-[12.5px] font-medium text-ink hover:bg-panel"
        >
          <PlusIcon width={13} height={13} />
          New Event
        </button>
      </div>

      {error && (
        <p className="mt-4 flex items-center gap-1.5 text-[13px] text-red-300">
          <WarningIcon width={14} height={14} /> {error}
        </p>
      )}

      {isCreating && (
        <EventForm
          token={token}
          onCancel={() => setIsCreating(false)}
          onDone={() => {
            setIsCreating(false);
            refresh();
          }}
        />
      )}

      {isLoading ? (
        <p className="mt-6 text-[13.5px] text-muted">Loading…</p>
      ) : events.length === 0 ? (
        <p className="mt-6 text-[13.5px] text-muted-2">No events yet — create the first one above.</p>
      ) : (
        <div className="mt-5 flex flex-col gap-3">
          {events.map((ev) =>
            editingId === ev.id ? (
              <EventForm
                key={ev.id}
                token={token}
                existing={ev}
                onCancel={() => setEditingId(null)}
                onDone={() => {
                  setEditingId(null);
                  refresh();
                }}
              />
            ) : (
              <div key={ev.id} className="card-glass flex items-center justify-between gap-4 rounded-xl p-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg holiday-gradient-soft text-gold">
                    <CalendarIcon width={16} height={16} />
                  </span>
                  <div>
                    <p className="flex items-center gap-2 text-[14px] font-semibold text-ink">
                      {ev.name}
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10.5px] font-medium capitalize ${ev.status === "active"
                          ? "bg-green/15 text-green"
                          : ev.status === "upcoming"
                            ? "bg-panel-2 text-muted"
                            : "bg-panel-2 text-muted-2"
                          }`}
                      >
                        {ev.status}
                      </span>
                      <span
                        className="flex items-center gap-1 rounded-full bg-panel-2 px-2 py-0.5 text-[10.5px] font-medium text-muted"
                        title={`Theme: ${THEME_PRESETS[ev.theme as ThemeKey]?.label ?? ev.theme}`}
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: THEME_PRESETS[ev.theme as ThemeKey]?.gradA ?? "#888" }}
                        />
                        {THEME_PRESETS[ev.theme as ThemeKey]?.label ?? ev.theme}
                      </span>
                    </p>
                    <p className="mt-0.5 text-[12px] text-muted-2">
                      {toDateInput(ev.startDate)} → {toDateInput(ev.endDate)}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {ev.status !== "active" && (
                    <button
                      onClick={() => handleActivate(ev.id)}
                      disabled={busyId === ev.id}
                      className="flex items-center gap-1.5 rounded-lg bg-green px-3 py-1.5 text-[12px] font-semibold text-white disabled:opacity-60"
                    >
                      <CheckIcon width={13} height={13} />
                      {busyId === ev.id ? "Activating…" : "Activate"}
                    </button>
                  )}
                  <button
                    onClick={() => setEditingId(ev.id)}
                    className="rounded-lg border border-border px-3 py-1.5 text-[12px] font-medium text-ink hover:bg-panel"
                  >
                    Edit
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}

function EventForm({
  token,
  existing,
  onCancel,
  onDone,
}: {
  token: string;
  existing?: ApiEvent;
  onCancel: () => void;
  onDone: () => void;
}) {
  const [name, setName] = useState(existing?.name ?? "");
  const [icon, setIcon] = useState(existing?.icon ?? "tree");
  const [startDate, setStartDate] = useState(toDateInput(existing?.startDate ?? ""));
  const [theme, setTheme] = useState<ThemeKey>((existing?.theme as ThemeKey) ?? "christmas");
  const [endDate, setEndDate] = useState(toDateInput(existing?.endDate ?? ""));
  const [coverUrl, setCoverUrl] = useState(existing?.coverUrl ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (!name.trim() || !startDate || !endDate) {
      setError("Name, start date and end date are required.");
      return;
    }
    setError(null);
    setIsSaving(true);
    try {
      if (existing) {
        await updateEventRequest(token, existing.id, {
          name: name.trim(),
          icon,
          theme,
          startDate,
          endDate,
          coverUrl: coverUrl.trim() || undefined,
        });
      } else {
        await createEventRequest(token, {
          name: name.trim(),
          icon,
          theme,
          startDate,
          endDate,
          coverUrl: coverUrl.trim() || undefined,
        });
      }
      onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't save this event.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="mt-4 rounded-xl border border-border bg-panel-2/60 p-4">
      <div className="grid grid-cols-2 gap-2.5">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Event name (e.g. Christmas 2026)"
          className="col-span-2 rounded-lg border border-border bg-panel px-3 py-2 text-[13px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
        />
        <select
          value={icon}
          onChange={(e) => setIcon(e.target.value)}
          className="rounded-lg border border-border bg-panel px-3 py-2 text-[13px] text-ink outline-none focus:border-green"
        >
          {ICONS.map((i) => (
            <option key={i} value={i}>
              {i}
            </option>
          ))}
        </select>
        <select
          value={theme}
          onChange={(e) => setTheme(e.target.value as ThemeKey)}
          className="rounded-lg border border-border bg-panel px-3 py-2 text-[13px] text-ink outline-none focus:border-green"
        >
          {THEME_OPTIONS.map((t) => (
            <option key={t} value={t}>
              {THEME_PRESETS[t].label}
            </option>
          ))}
        </select>
        <input
          value={coverUrl}
          onChange={(e) => setCoverUrl(e.target.value)}
          placeholder="Cover image URL (optional)"
          className="col-span-2 rounded-lg border border-border bg-panel px-3 py-2 text-[13px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
        />
        <label className="flex flex-col gap-1 text-[11.5px] text-muted-2">
          Start date
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="rounded-lg border border-border bg-panel px-3 py-2 text-[13px] text-ink outline-none focus:border-green"
          />
        </label>
        <label className="flex flex-col gap-1 text-[11.5px] text-muted-2">
          End date
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="rounded-lg border border-border bg-panel px-3 py-2 text-[13px] text-ink outline-none focus:border-green"
          />
        </label>
      </div>

      {error && <p className="mt-2 text-[12px] text-red-300">{error}</p>}

      <div className="mt-3 flex gap-2">
        <button
          onClick={submit}
          disabled={isSaving}
          className="flex-1 rounded-lg holiday-gradient py-2 text-[12.5px] font-semibold text-white disabled:opacity-60"
        >
          {isSaving ? "Saving…" : existing ? "Save Changes" : "Create Event"}
        </button>
        <button
          onClick={onCancel}
          className="flex-1 rounded-lg border border-border py-2 text-[12.5px] font-medium text-muted hover:bg-panel"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
