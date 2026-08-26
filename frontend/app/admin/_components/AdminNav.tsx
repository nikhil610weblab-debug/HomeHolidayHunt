"use client";

import { CalendarIcon, CheckIcon } from "@/lib/icons";

export type AdminTab = "nominations" | "events";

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
  ];

  return (
    <div className="mt-6 flex gap-2 border-b border-border">
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={`flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-[13.5px] font-medium transition ${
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
