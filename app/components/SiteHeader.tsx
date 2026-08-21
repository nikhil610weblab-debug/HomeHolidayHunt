"use client";

import Link from "next/link";
import Logo from "./Logo";
import { useAuthModal } from "@/lib/AuthModalContext";
import { useAuthSession } from "@/lib/AuthSessionContext";

const LINKS = [
  { label: "Explore Homes", href: "/h" },
  { label: "Events", href: "#events" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Sponsors", href: "/support-local" },
  { label: "About Us", href: "#about" },
  { label: "Contact", href: "#contact" },
];

export default function SiteHeader() {
  const { openLogin, openSignup } = useAuthModal();
  const { user, logout } = useAuthSession();

  return (
    <header className="sticky top-0 z-[1000] border-b border-white/10 bg-[#020713]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 sm:px-8">
        <Logo />
        <nav className="hidden items-center gap-7 lg:flex">
          {LINKS.map((l) => (
            <Link key={l.label} href={l.href} className="text-[13.5px] font-medium text-white/75 transition hover:text-white">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2.5">
          {user ? (
            <>
              <div className="hidden rounded-lg border border-white/10 bg-white/[.03] px-3 py-2 text-right sm:block">
                <div className="text-[12px] font-semibold text-white">{user.name}</div>
                <div className="text-[10px] uppercase tracking-wider text-white/50">{user.role}</div>
              </div>
              <button onClick={logout} className="rounded-lg border border-white/15 bg-white/[.02] px-4 py-2 text-[13px] font-medium text-white hover:bg-white/[.06]">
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
