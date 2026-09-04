"use client";

import { useEffect, useRef, useState } from "react";
import { ApiAnalytics, ApiError, getAnalyticsRequest } from "@/lib/api";
import { WarningIcon } from "@/lib/icons";

const POLL_MS = 15000;

export default function AnalyticsPanel({ token }: { token: string }) {
  const [data, setData] = useState<ApiAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  async function load(showSpinner: boolean) {
    if (showSpinner) setIsLoading(true);
    setError(null);
    try {
      const res = await getAnalyticsRequest(token);
      setData(res.analytics);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't load analytics.");
    } finally {
      if (showSpinner) setIsLoading(false);
    }
  }

  useEffect(() => {
    load(true);
    intervalRef.current = setInterval(() => load(false), POLL_MS);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [token]);

  if (isLoading) return <p className="text-[13.5px] text-muted">Loading…</p>;
  if (error) {
    return (
      <p className="flex items-center gap-1.5 text-[13px] text-red-300">
        <WarningIcon width={14} height={14} /> {error}
      </p>
    );
  }
  if (!data) return null;

  const cards = [
    { label: "Total Users", value: data.totalUsers },
    { label: "Total Homes", value: data.totalHomes },
    { label: "Active Homes", value: data.activeHomes },
    { label: "QR Scans (Total)", value: data.totalScans },
    { label: "QR Scans (Today)", value: data.scansToday },
    { label: "Messages", value: data.totalMessages },
    { label: "Avg Rating", value: data.avgRatingSiteWide ? data.avgRatingSiteWide.toFixed(2) : "—" },
    { label: "Total Ratings", value: data.totalRatings },
  ];

  const breakdowns = [
    { title: "Nominations", data: data.nominationsByStatus },
    { title: "Users by Role", data: data.usersByRole },
    { title: "Yard Signs", data: data.yardSignsByStatus },
    { title: "Fulfillments", data: data.fulfillmentsByStatus },
  ];

  const maxScans = Math.max(1, ...data.scansByDay.map((d) => d.count));

  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="text-[12px] text-muted-2">Live — refreshes every 15s</p>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {cards.map((c) => (
          <div key={c.label} className="card-glass rounded-xl p-4">
            <p className="text-[12px] text-muted-2">{c.label}</p>
            <p className="mt-1 text-[20px] font-bold text-ink">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="card-glass rounded-xl p-4">
          <p className="text-[13.5px] font-semibold text-ink">QR Scans — Last 7 Days</p>
          <div className="mt-3 flex items-end gap-2" style={{ height: 80 }}>
            {data.scansByDay.map((d) => (
              <div key={d.date} className="flex flex-1 flex-col items-center gap-1">
                <div
                  className="w-full rounded-t holiday-gradient"
                  style={{ height: `${Math.max(4, (d.count / maxScans) * 64)}px` }}
                  title={`${d.date}: ${d.count} scans`}
                />
                <span className="text-[10px] text-muted-2">{d.date.slice(5)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card-glass rounded-xl p-4">
          <p className="text-[13.5px] font-semibold text-ink">Recent Activity</p>
          <div className="mt-3 flex flex-col gap-2 max-h-[220px] overflow-y-auto">
            {data.recentActivity.length === 0 ? (
              <p className="text-[12.5px] text-muted-2">No activity yet.</p>
            ) : (
              data.recentActivity.map((item, i) => (
                <div key={i} className="flex items-center justify-between text-[12.5px]">
                  <span className="text-muted">
                    {item.type === "scan" ? "📷 Scan" : "💬 Message"} — {item.homeTitle}
                    {item.type === "message" && item.rating ? ` (${item.rating}★)` : ""}
                  </span>
                  <span className="text-muted-2">
                    {new Date(item.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {breakdowns.map((b) => (
          <div key={b.title} className="card-glass rounded-xl p-4">
            <p className="text-[13.5px] font-semibold text-ink">{b.title}</p>
            <div className="mt-3 flex flex-col gap-2">
              {Object.entries(b.data).length === 0 ? (
                <p className="text-[12.5px] text-muted-2">No data yet.</p>
              ) : (
                Object.entries(b.data).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between text-[12.5px]">
                    <span className="capitalize text-muted">{key}</span>
                    <span className="font-semibold text-ink">{value}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}