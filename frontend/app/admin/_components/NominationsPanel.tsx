"use client";

import { useEffect, useState } from "react";
import {
  ApiError,
  ApiEvent,
  ApiNomination,
  listEventsRequest,
  listNominationsRequest,
  reviewNominationRequest,
} from "@/lib/api";
import { CheckIcon, CloseIcon, PinIcon, WarningIcon } from "@/lib/icons";

type StatusFilter = ApiNomination["status"];

export default function NominationsPanel({ token }: { token: string }) {
  const [status, setStatus] = useState<StatusFilter>("pending");
  const [nominations, setNominations] = useState<ApiNomination[]>([]);
  const [events, setEvents] = useState<ApiEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [approvingId, setApprovingId] = useState<string | null>(null);

  async function refresh() {
    setIsLoading(true);
    setError(null);
    try {
      const [nomRes, evRes] = await Promise.all([
        listNominationsRequest(token, status),
        listEventsRequest(),
      ]);
      setNominations(nomRes.nominations);
      setEvents(evRes.events);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't load nominations.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  async function handleReject(id: string) {
    if (!confirm("Reject this nomination? This can't be undone.")) return;
    try {
      await reviewNominationRequest(token, id, { status: "rejected" });
      setNominations((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      alert(err instanceof ApiError ? err.message : "Couldn't reject this nomination.");
    }
  }

  return (
    <div>
      <div className="flex gap-2">
        {(["pending", "approved", "rejected"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium capitalize transition ${
              status === s ? "bg-panel-2 text-ink" : "text-muted hover:text-ink"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {error && (
        <p className="mt-4 flex items-center gap-1.5 text-[13px] text-red-300">
          <WarningIcon width={14} height={14} /> {error}
        </p>
      )}

      {isLoading ? (
        <p className="mt-6 text-[13.5px] text-muted">Loading…</p>
      ) : nominations.length === 0 ? (
        <p className="mt-6 text-[13.5px] text-muted-2">No {status} nominations.</p>
      ) : (
        <div className="mt-5 flex flex-col gap-3">
          {nominations.map((n) => (
            <div key={n.id} className="card-glass rounded-xl p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[14.5px] font-semibold text-ink">{n.address}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[12px] text-muted-2">
                    <PinIcon width={12} height={12} />
                    {typeof n.lat === "number" && typeof n.lng === "number"
                      ? `${n.lat.toFixed(4)}, ${n.lng.toFixed(4)}`
                      : "No pin dropped"}
                  </p>
                  {n.notes && <p className="mt-2 text-[13px] text-muted">{n.notes}</p>}
                  <p className="mt-2 text-[11.5px] text-muted-2">
                    Nominated by {n.nominator?.name ?? "a guest"} ·{" "}
                    {new Date(n.createdAt).toLocaleDateString()}
                  </p>
                  {n.status !== "pending" && n.reviewer && (
                    <p className="text-[11.5px] text-muted-2">Reviewed by {n.reviewer.name}</p>
                  )}
                </div>
                {n.photoUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={n.photoUrl}
                    alt=""
                    className="h-16 w-20 shrink-0 rounded-lg object-cover"
                  />
                )}
              </div>

              {status === "pending" && (
                <>
                  {approvingId === n.id ? (
                    <ApproveForm
                      token={token}
                      nomination={n}
                      events={events}
                      onCancel={() => setApprovingId(null)}
                      onDone={() => {
                        setApprovingId(null);
                        setNominations((prev) => prev.filter((x) => x.id !== n.id));
                      }}
                    />
                  ) : (
                    <div className="mt-3 flex gap-2">
                      <button
                        onClick={() => setApprovingId(n.id)}
                        disabled={typeof n.lat !== "number" || typeof n.lng !== "number"}
                        title={
                          typeof n.lat !== "number"
                            ? "This nomination has no map pin and can't be approved yet"
                            : undefined
                        }
                        className="flex items-center gap-1.5 rounded-lg bg-green px-3.5 py-1.5 text-[12.5px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <CheckIcon width={14} height={14} /> Approve
                      </button>
                      <button
                        onClick={() => handleReject(n.id)}
                        className="flex items-center gap-1.5 rounded-lg border border-border px-3.5 py-1.5 text-[12.5px] font-medium text-muted hover:bg-panel"
                      >
                        <CloseIcon width={14} height={14} /> Reject
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ApproveForm({
  token,
  nomination,
  events,
  onCancel,
  onDone,
}: {
  token: string;
  nomination: ApiNomination;
  events: ApiEvent[];
  onCancel: () => void;
  onDone: () => void;
}) {
  const activeEvent = events.find((e) => e.status === "active");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [title, setTitle] = useState("");
  const [eventId, setEventId] = useState(activeEvent?.id ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (!city.trim() || !state.trim()) {
      setError("City and state are required to approve a nomination.");
      return;
    }
    setError(null);
    setIsSaving(true);
    try {
      await reviewNominationRequest(token, nomination.id, {
        status: "approved",
        city: city.trim(),
        state: state.trim(),
        title: title.trim() || undefined,
        eventId: eventId || undefined,
      });
      onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't approve this nomination.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="mt-3 rounded-lg border border-border bg-panel-2/60 p-3">
      <p className="text-[12.5px] font-medium text-muted">
        A couple more details to turn this into a live listing:
      </p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="City *"
          className="rounded-lg border border-border bg-panel px-3 py-2 text-[13px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
        />
        <input
          value={state}
          onChange={(e) => setState(e.target.value)}
          placeholder="State *"
          className="rounded-lg border border-border bg-panel px-3 py-2 text-[13px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
        />
      </div>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Home name (optional)"
        className="mt-2 w-full rounded-lg border border-border bg-panel px-3 py-2 text-[13px] text-ink placeholder:text-muted-2 outline-none focus:border-green"
      />
      <select
        value={eventId}
        onChange={(e) => setEventId(e.target.value)}
        className="mt-2 w-full rounded-lg border border-border bg-panel px-3 py-2 text-[13px] text-ink outline-none focus:border-green"
      >
        <option value="">No event (unassigned)</option>
        {events.map((ev) => (
          <option key={ev.id} value={ev.id}>
            {ev.name} {ev.status === "active" ? "(active)" : `(${ev.status})`}
          </option>
        ))}
      </select>

      {error && <p className="mt-1.5 text-[12px] text-red-300">{error}</p>}

      <div className="mt-2.5 flex gap-2">
        <button
          onClick={submit}
          disabled={isSaving}
          className="flex-1 rounded-lg bg-green py-2 text-[12.5px] font-semibold text-white disabled:opacity-60"
        >
          {isSaving ? "Approving…" : "Confirm Approval"}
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
