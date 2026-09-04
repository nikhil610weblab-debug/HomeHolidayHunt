"use client";

import { useEffect, useState } from "react";
import {
  ApiError,
  ApiYardSignHome,
  listYardSignsRequest,
  updateYardSignStatusRequest,
} from "@/lib/api";
import { PrintIcon, WarningIcon } from "@/lib/icons";

const STATUSES: ApiYardSignHome["yardSignStatus"][] = ["requested", "printed", "delivered"];

export default function YardSignPanel({ token }: { token: string }) {
  const [status, setStatus] = useState<ApiYardSignHome["yardSignStatus"] | "">("");
  const [homes, setHomes] = useState<ApiYardSignHome[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function refresh() {
    setIsLoading(true);
    setError(null);
    try {
      const res = await listYardSignsRequest(token, status || undefined);
      setHomes(res.homes);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't load yard sign statuses.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  async function handleStatusChange(homeId: string, next: ApiYardSignHome["yardSignStatus"]) {
    setBusyId(homeId);
    try {
      await updateYardSignStatusRequest(token, homeId, next);
      await refresh();
    } catch (err) {
      alert(err instanceof ApiError ? err.message : "Couldn't update this yard sign's status.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <div className="flex gap-2">
        <button
          onClick={() => setStatus("")}
          className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition ${
            status === "" ? "bg-panel-2 text-ink" : "text-muted hover:text-ink"
          }`}
        >
          All
        </button>
        {STATUSES.map((s) => (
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
      ) : homes.length === 0 ? (
        <p className="mt-6 text-[13.5px] text-muted-2">No homes match this filter.</p>
      ) : (
        <div className="mt-5 flex flex-col gap-3">
          {homes.map((h) => (
            <div key={h.id} className="card-glass flex items-center justify-between gap-4 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg holiday-gradient-soft text-gold">
                  <PrintIcon width={16} height={16} />
                </span>
                <div>
                  <p className="text-[14px] font-semibold text-ink">{h.title || h.address}</p>
                  <p className="text-[12px] text-muted-2">
                    {h.address}, {h.city} {h.state}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <a>              
                  href={`/yard-sign/${h.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-border px-3 py-1.5 text-[12px] font-medium text-ink hover:bg-panel"
                &gt;
                  Print
                </a>
                <select
                  value={h.yardSignStatus}
                  disabled={busyId === h.id}
                  onChange={(e) => handleStatusChange(h.id, e.target.value as ApiYardSignHome["yardSignStatus"])}
                  className="rounded-lg border border-border bg-panel px-2.5 py-1.5 text-[12.5px] text-ink outline-none focus:border-green disabled:opacity-60"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}