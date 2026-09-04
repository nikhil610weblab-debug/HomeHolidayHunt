"use client";

import Link from "next/link";
import Logo from "./Logo";
import { useAuthModal } from "@/lib/AuthModalContext";
import { useAuth } from "@/lib/AuthContext";
import { useActiveEvent } from "@/lib/EventThemeContext";

const LINKS = [
  { label: "Near Me", href: "/h?tab=near-me" },
  { label: "My Tour", href: "/h?tab=my-tour" },
  { label: "Nominate", href: "/h?tab=nominate" },
  { label: "Events", href: "/#events" },
  { label: "How It Works", href: "/#how-it-works" },
];

export default function SiteHeader() {
  const { openLogin, openSignup } = useAuthModal();
  const { user, logout } = useAuth();
  const { activeEvent } = useActiveEvent();

  return (
    <header className="relative z-40 border-b border-white/10 bg-[#020713]/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 sm:px-8">
        <div className="flex items-center gap-3">
          <Logo />
          {activeEvent && (
            <span className="hidden items-center gap-1.5 rounded-full holiday-gradient-soft px-3 py-1 text-[11.5px] font-semibold text-gold sm:flex">
              {activeEvent.name}
            </span>
          )}
        </div>
        
        <nav className="hidden items-center gap-7 lg:flex">
          {LINKS.map((l) => <Link key={l.label} href={l.href} className="text-[13.5px] font-medium text-white/75 transition hover:text-white">{l.label}</Link>)}
        </nav>
        <div className="flex items-center gap-2.5">
          {user ? (
            <>
              <span className="hidden text-[13px] font-medium text-white/85 sm:inline">
                Hi, {user.name.split(" ")[0]}
              </span>
              <button
                onClick={logout}
                className="rounded-lg border border-white/15 bg-white/[.02] px-4 py-2 text-[13px] font-medium text-white hover:bg-white/[.06]"
              >
                Log Out
              </button>
            </>
          ) : (
            <>
              <button onClick={openLogin} className="rounded-lg border border-white/15 bg-white/[.02] px-4 py-2 text-[13px] font-medium text-white hover:bg-white/[.06]">Log In</button>
              <button onClick={() => openSignup()} className="rounded-lg bg-purple px-4 py-2 text-[13px] font-semibold text-white shadow-[0_0_18px_rgba(124,58,237,.3)] hover:bg-purple-dark">Sign Up</button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}