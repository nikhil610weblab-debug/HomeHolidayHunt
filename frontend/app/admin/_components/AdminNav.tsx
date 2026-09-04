"use client";

import { CalendarIcon, CheckIcon, CrownIcon, PrintIcon, RouteIcon, UsersIcon, GridIcon } from "@/lib/icons";

export type AdminTab =
  | "nominations"
  | "events"
  | "users"
  | "sponsors"
  | "yard-signs"
  | "fulfillment"
  | "analytics";

export default function AdminNav({
  active,
  onChange,
}: {
  active: AdminTab;
  onChange: (tab: AdminTab) => void;
}) {
  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: "nominations", label: "Nominations", icon: <CheckIcon width={15} height={15} /> },
    { id: "events", label: "Events", icon: <CalendarIcon width={15} height={15} /> },
    { id: "users", label: "Users", icon: <UsersIcon width={15} height={15} /> },
    { id: "sponsors", label: "Sponsors", icon: <CrownIcon width={15} height={15} /> },
    { id: "yard-signs", label: "Yard Signs", icon: <PrintIcon width={15} height={15} /> },
    { id: "fulfillment", label: "Fulfillment", icon: <RouteIcon width={15} height={15} /> },
    { id: "analytics", label: "Analytics", icon: <GridIcon width={15} height={15} /> },
  ];

  return (
    <div className="mt-6 flex gap-2 overflow-x-auto border-b border-border">
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={`flex shrink-0 items-center gap-1.5 border-b-2 px-4 py-2.5 text-[13.5px] font-medium transition ${
            active === t.id
              ? "border-green text-ink"
              : "border-transparent text-muted hover:text-ink"
          }`}
        >
          {t.icon}
          {t.label}
        </button>
      ))}
    </div>
  );
}