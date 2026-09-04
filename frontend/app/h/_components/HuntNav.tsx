"use client";

import Link from "next/link";
import Logo from "@/app/components/Logo";
import { useAuth } from "@/lib/AuthContext";
import { MapIcon, UsersIcon, CrownIcon, UserIcon, HouseIcon } from "@/lib/icons";
import type { HuntTab } from "../page";

const TABS: { id: HuntTab; label: string; icon: typeof MapIcon; badge?: string }[] = [
  { id: "near-me", label: "Near Me", icon: MapIcon },
  { id: "my-tour", label: "My Tour", icon: UsersIcon },
  { id: "nominate", label: "Nominate", icon: CrownIcon, badge: "+50 XP" },
  { id: "login", label: "Log In", icon: UserIcon },
];

export default function HuntNav({
  active, 
  onChange, 
}: {
  active: HuntTab;
  onChange: (t: HuntTab) => void;
}) {
  const { user } = useAuth();
  const isHomeowner = user?.role === "homeowner" || user?.role === "admin";

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-[#020713]/80 backdrop-blur">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-3.5">
        <Logo />
        <nav className="flex items-center gap-1.5">
          {isHomeowner && (
            <Link
              href="/homeowner"
              className="flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[13px] font-medium text-muted hover:text-ink"
            >
              <HouseIcon width={16} height={16} />
              My Dashboard
            </Link>
          )}

          {TABS.map((tab) => {
            const isActive = tab.id === active;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => onChange(tab.id)}
                className={`relative flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[13px] font-medium transition ${isActive
                  ? "holiday-gradient text-white shadow-[0_0_16px_rgba(220,38,38,0.3)]"
                  : "text-muted hover:text-ink"
                  }`}
              >
                <Icon width={16} height={16} />
                {tab.label}
                {tab.badge && (
                  <span className="ml-1 rounded-full bg-gold px-1.5 py-[1px] text-[10px] font-bold text-[#241503]">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

